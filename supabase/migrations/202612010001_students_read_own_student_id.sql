begin;

alter table public.students enable row level security;

grant select on table public.students to authenticated;

commit;
