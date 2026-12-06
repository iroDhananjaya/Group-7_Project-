begin;

alter table public.students
    add column if not exists is_active boolean not null default true;

grant select on table public.students to authenticated;
revoke update on table public.students from authenticated;
grant update (is_active) on table public.students to authenticated;
revoke delete on table public.students from authenticated;

drop policy if exists students_delete_admin on public.students;
drop policy if exists students_update_admin on public.students;

create policy students_update_admin
    on public.students
    for update
    to authenticated
    using (
        exists (
            select 1
            from public.profiles as p
            where p.id = (select auth.uid())
              and p.role = 'admin'
        )
    )
    with check (
        exists (
            select 1
            from public.profiles as p
            where p.id = (select auth.uid())
              and p.role = 'admin'
        )
    );

commit;
