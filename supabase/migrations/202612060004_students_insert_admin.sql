begin;

grant insert on table public.students to authenticated;

drop policy if exists students_insert_admin on public.students;

create policy students_insert_admin
    on public.students
    for insert
    to authenticated
    with check (
        exists (
            select 1
            from public.profiles as p
            where p.id = (select auth.uid())
              and p.role = 'admin'
        )
    );

commit;
