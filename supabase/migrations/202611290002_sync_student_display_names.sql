begin;

update auth.users as u
set raw_user_meta_data =
    coalesce(u.raw_user_meta_data, '{}'::jsonb)
    || jsonb_build_object(
        'full_name', s.full_name,
        'name', s.full_name,
        'display_name', s.full_name
    )
from public.students as s
where lower(trim(u.email)) = lower(trim(s.email))
  and nullif(trim(s.full_name), '') is not null;

commit;
