-- 많이 찾는 검색어
-- 누가 검색했는지는 남기지 않고 검색어와 언어, 시각만 저장해요.
-- 표에 직접 쓰거나 읽을 수 없고, 아래 두 함수로만 다뤄요.

create table public.search_events (
  id bigint generated always as identity primary key,
  q text not null check (char_length(q) between 2 and 40),
  lang text not null check (lang in ('ko', 'en')),
  created_at timestamptz not null default now()
);
create index search_events_recent_idx on public.search_events (lang, created_at desc);
alter table public.search_events enable row level security;
-- 정책이 없으니 anon/로그인 사용자 모두 표에 직접 접근할 수 없어요.

create function public.log_search(p_q text, p_lang text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  t text := lower(regexp_replace(btrim(coalesce(p_q, '')), '\s+', ' ', 'g'));
begin
  if p_lang not in ('ko', 'en') or char_length(t) < 2 or char_length(t) > 40 then
    return;
  end if;
  -- 이메일·주소·키처럼 보이는 건 저장하지 않아요
  if t ~ '[@/\\:=]' or t ~ '[a-z0-9_-]{20,}' or t ~ '\d{6,}' then
    return;
  end if;
  insert into public.search_events (q, lang) values (t, p_lang);
end;
$$;

-- 최근 p_days일 동안 3번 이상 나온 검색어만 (한두 사람이 친 글자가 홈에 뜨지 않게)
create function public.top_searches(p_lang text, p_days int default 14, p_limit int default 8)
returns table (q text, n bigint)
language sql stable security definer set search_path = '' as $$
  select e.q, count(*) as n
  from public.search_events e
  where e.lang = p_lang
    and e.created_at > now() - make_interval(days => least(greatest(p_days, 1), 60))
  group by e.q
  having count(*) >= 3
  order by n desc, e.q
  limit least(greatest(p_limit, 1), 12);
$$;

-- 오래된 기록은 90일 뒤 지워요 (운영자가 주기적으로 실행하거나 pg_cron에 등록)
create function public.prune_search_events() returns void
language sql security definer set search_path = '' as $$
  delete from public.search_events where created_at < now() - interval '90 days';
$$;

revoke all on function public.log_search(text, text) from public;
revoke all on function public.top_searches(text, int, int) from public;
revoke all on function public.prune_search_events() from public;
grant execute on function public.log_search(text, text) to anon, authenticated;
grant execute on function public.top_searches(text, int, int) to anon, authenticated;
