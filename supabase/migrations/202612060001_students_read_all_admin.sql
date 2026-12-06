begin;

grant select on table public.students to authenticated;

drop policy if exists students_select_admin on public.students;

create policy students_select_admin
    on public.students
    for select
    to authenticated
    using (
        exists (
            select 1
            from public.profiles as p
            where p.id = (select auth.uid())
              and p.role = 'admin'
        )
    );

commit;
