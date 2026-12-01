begin;

grant usage on schema public to authenticated;
grant select (id, role) on table public.profiles to authenticated;

alter table public.profiles enable row level security;

drop policy if exists profiles_select_own_role on public.profiles;

create policy profiles_select_own_role
    on public.profiles
    for select
    to authenticated
    using ((select auth.uid()) = id);

commit;
