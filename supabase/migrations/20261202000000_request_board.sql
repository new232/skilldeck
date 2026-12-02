-- 스킬 요청 게시판 (1단계)
-- 필요한 사람이 "이런 스킬이 필요해요"를 올리고, 다른 사람이 기존 스킬을 연결하거나 "제가 만들게요"로 답해요.

-- ---------- 프로필: GitHub 로그인 정보에서 자동 생성 ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'user_name', new.raw_user_meta_data ->> 'preferred_username', split_part(new.email, '@', 1), 'user'),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- 운영자 ----------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- 요청 ----------
create table public.requests (
  id bigint generated always as identity primary key,
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 5 and 120),
  body text not null default '' check (char_length(body) <= 4000),
  topics text[] not null default '{}' check (cardinality(topics) <= 3),
  agents text[] not null default '{}' check (cardinality(agents) <= 5),
  lang text not null default 'ko' check (lang in ('ko', 'en')),
  status text not null default 'open' check (status in ('open', 'solved')),
  accepted_answer_id bigint,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index requests_created_idx on public.requests (created_at desc);

-- ---------- 답변 ----------
create table public.answers (
  id bigint generated always as identity primary key,
  request_id bigint not null references public.requests (id) on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('existing', 'build', 'comment')),
  -- 'existing': 사이트 목록의 스킬 id (owner/repo/skill)
  skill_id text check (skill_id is null or skill_id ~ '^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$'),
  -- 'build': 만든(또는 만들 예정인) GitHub 저장소
  repo_url text check (repo_url is null or repo_url ~ '^https://github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+/?$'),
  body text not null default '' check (char_length(body) <= 2000),
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  check (kind <> 'existing' or skill_id is not null),
  check (kind <> 'comment' or char_length(body) >= 2)
);
create index answers_request_idx on public.answers (request_id, created_at);

alter table public.requests
  add constraint requests_accepted_answer_fk foreign key (accepted_answer_id) references public.answers (id) on delete set null;

-- ---------- 나도 필요해요 ----------
create table public.metoos (
  request_id bigint not null references public.requests (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (request_id, user_id)
);

-- ---------- 신고 ----------
create table public.reports (
  id bigint generated always as identity primary key,
  target_type text not null check (target_type in ('request', 'answer')),
  target_id bigint not null,
  reporter_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  reason text not null check (char_length(reason) between 2 and 500),
  created_at timestamptz not null default now(),
  unique (target_type, target_id, reporter_id)
);

-- ---------- 스팸 방지: 하루 작성 한도 ----------
create function public.enforce_daily_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  n int;
  lim int := case tg_table_name when 'requests' then 10 when 'answers' then 50 else 30 end;
  col text := case tg_table_name when 'reports' then 'reporter_id' else 'author_id' end;
begin
  execute format('select count(*) from public.%I where %I = $1 and created_at > now() - interval ''1 day''', tg_table_name, col)
    into n using auth.uid();
  if n >= lim then
    raise exception 'daily_limit' using hint = format('하루에 %s개까지 쓸 수 있어요', lim);
  end if;
  return new;
end;
$$;
create trigger requests_limit before insert on public.requests for each row execute function public.enforce_daily_limit();
create trigger answers_limit before insert on public.answers for each row execute function public.enforce_daily_limit();
create trigger reports_limit before insert on public.reports for each row execute function public.enforce_daily_limit();

-- 작성자는 바꿀 수 없고, 숨김·채택은 정해진 길로만 바뀌어요
create function public.guard_request_update() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.author_id <> old.author_id or new.created_at <> old.created_at then
    raise exception 'immutable_fields';
  end if;
  if new.hidden <> old.hidden and not public.is_admin() then
    raise exception 'admin_only';
  end if;
  if new.accepted_answer_id is distinct from old.accepted_answer_id and new.accepted_answer_id is not null
     and not exists (select 1 from public.answers a where a.id = new.accepted_answer_id and a.request_id = new.id) then
    raise exception 'answer_not_in_request';
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger requests_guard before update on public.requests for each row execute function public.guard_request_update();

create function public.guard_answer_update() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.author_id <> old.author_id or new.request_id <> old.request_id or new.created_at <> old.created_at then
    raise exception 'immutable_fields';
  end if;
  if new.hidden <> old.hidden and not public.is_admin() then
    raise exception 'admin_only';
  end if;
  return new;
end;
$$;
create trigger answers_guard before update on public.answers for each row execute function public.guard_answer_update();

-- ---------- 목록용 뷰: 답변 수·나도 필요해요 수 ----------
create view public.request_feed with (security_invoker = true) as
select
  r.*,
  p.username as author_name,
  p.avatar_url as author_avatar,
  (select count(*) from public.answers a where a.request_id = r.id and not a.hidden)::int as answer_count,
  (select count(*) from public.metoos m where m.request_id = r.id)::int as metoo_count
from public.requests r
join public.profiles p on p.id = r.author_id;

-- ---------- 행 단위 보안 ----------
alter table public.profiles enable row level security;
alter table public.admins enable row level security;
alter table public.requests enable row level security;
alter table public.answers enable row level security;
alter table public.metoos enable row level security;
alter table public.reports enable row level security;

create policy "profiles readable" on public.profiles for select using (true);
create policy "own profile update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

create policy "admins see admins" on public.admins for select using (public.is_admin());

create policy "requests readable" on public.requests for select
  using (not hidden or author_id = auth.uid() or public.is_admin());
create policy "signed-in users post" on public.requests for insert to authenticated
  with check (author_id = auth.uid() and status = 'open' and accepted_answer_id is null and not hidden);
create policy "author or admin edits" on public.requests for update to authenticated
  using (author_id = auth.uid() or public.is_admin());
create policy "author or admin deletes" on public.requests for delete to authenticated
  using (author_id = auth.uid() or public.is_admin());

create policy "answers readable" on public.answers for select
  using (not hidden or author_id = auth.uid() or public.is_admin());
create policy "signed-in users answer" on public.answers for insert to authenticated
  with check (author_id = auth.uid() and not hidden
    and exists (select 1 from public.requests r where r.id = request_id and not r.hidden));
create policy "author or admin edits answer" on public.answers for update to authenticated
  using (author_id = auth.uid() or public.is_admin());
create policy "author or admin deletes answer" on public.answers for delete to authenticated
  using (author_id = auth.uid() or public.is_admin());

create policy "metoos readable" on public.metoos for select using (true);
create policy "own metoo" on public.metoos for insert to authenticated with check (user_id = auth.uid());
create policy "remove own metoo" on public.metoos for delete to authenticated using (user_id = auth.uid());

create policy "file a report" on public.reports for insert to authenticated with check (reporter_id = auth.uid());
create policy "admins read reports" on public.reports for select using (public.is_admin());

-- 익명 방문자도 읽을 수 있게
grant select on public.request_feed to anon, authenticated;
