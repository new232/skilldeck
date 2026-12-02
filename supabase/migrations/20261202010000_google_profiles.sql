-- Google 로그인 사용자도 이름과 사진이 프로필에 들어가게 해요.
-- GitHub: user_name, avatar_url / Google: full_name 또는 name, picture 또는 avatar_url
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, username, avatar_url)
  values (
    new.id,
    left(coalesce(
      nullif(m ->> 'user_name', ''),
      nullif(m ->> 'preferred_username', ''),
      nullif(m ->> 'full_name', ''),
      nullif(m ->> 'name', ''),
      split_part(new.email, '@', 1),
      'user'
    ), 40),
    coalesce(nullif(m ->> 'avatar_url', ''), nullif(m ->> 'picture', ''))
  );
  return new;
end;
$$;
