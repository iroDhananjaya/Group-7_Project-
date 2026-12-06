begin;

grant delete on table public.students to authenticated;

drop policy if exists students_delete_admin on public.students;

create policy students_delete_admin
    on public.students
    for delete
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
