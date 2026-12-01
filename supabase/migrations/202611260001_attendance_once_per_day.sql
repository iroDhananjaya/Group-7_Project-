begin;

alter table public.attendance
    add column if not exists attendance_day date;

update public.attendance
set attendance_day = (marked_date at time zone 'Asia/Colombo')::date
where attendance_day is null
  and marked_date is not null;

do $$
begin
    if exists (
        select 1
        from public.attendance
        where attendance_day is null
    ) then
        raise exception 'Cannot add daily attendance uniqueness: attendance rows have no marked_date.';
    end if;
end
$$;

alter table public.attendance
    alter column attendance_day set not null;

create unique index if not exists attendance_student_attendance_day_key
    on public.attendance (student_id, attendance_day);

revoke insert on table public.attendance from public, anon, authenticated;

commit;
