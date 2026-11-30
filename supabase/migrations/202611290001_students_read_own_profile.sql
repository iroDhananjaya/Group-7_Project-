begin;

grant select (email, full_name) on table public.students to authenticated;

alter table public.students enable row level security;

drop policy if exists students_select_own_profile on public.students;

create policy students_select_own_profile
    on public.students
    for select
    to authenticated
    using (
        lower(trim(email)) = lower(trim((select auth.jwt() ->> 'email')))
    );

commit;
