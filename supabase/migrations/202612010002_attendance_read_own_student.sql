begin;

alter table public.attendance enable row level security;

grant select on table public.attendance to authenticated;

drop policy if exists attendance_select_own_student on public.attendance;

create policy attendance_select_own_student
    on public.attendance
    for select
    to authenticated
    using (
        student_id in (
            select s.student_id
            from public.students as s
            where lower(trim(s.email)) = lower(trim((select auth.jwt() ->> 'email')))
        )
    );

commit;
