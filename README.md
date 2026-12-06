# Group-7_Project-
For Group 12 Web Development Project

## QR attendance setup

The scanner and attendance dashboard use the Supabase project configured in
`jsFiles/supabaseClient.js`.

1. Apply `supabase/migrations/202611270001_profiles_read_own_role.sql` in that
   project's SQL Editor. It allows authenticated users to read only their own
   profile `id` and `role`, which the admin login and scanner use for access
   checks.
2. Apply `supabase/migrations/202611290001_students_read_own_profile.sql`. It
   enables row-level security and allows students to read their own profile.
3. Apply `supabase/migrations/202612010001_students_read_own_student_id.sql`.
   It allows the dashboard to read the student's ID, subject to that own-profile
   row-level policy.
4. Apply `supabase/migrations/202612060001_students_read_all_admin.sql`.
   It allows authenticated admins to view all student records for the
   Registered Prefects page while preserving students' own-row access.
5. Apply `supabase/migrations/202612060003_students_soft_remove_admin.sql`.
   It lets admins deactivate prefects without deleting attendance history. It
   also revokes the hard-delete permission from the earlier
   `202612060002_students_delete_admin.sql` migration if that was applied.
6. Apply `supabase/migrations/202612060004_students_insert_admin.sql`. It
   allows authenticated admins to register prefects.
7. Apply `supabase/migrations/202612010002_attendance_read_own_student.sql`.
   It allows authenticated students to read only their own attendance rows.
8. Apply `supabase/migrations/202611260001_attendance_once_per_day.sql`. It adds
   a Colombo-local attendance day and prevents more than one attendance row per
   student per day. If existing rows contain duplicates or missing `marked_date`
   values, resolve those rows before applying the migration.
9. Deploy `supabase/functions/mark-attendance` to the same project with the
   Supabase CLI (`supabase init` if this workspace has not been initialized,
   then `supabase link --project-ref <project-ref>` and
   `supabase functions deploy mark-attendance`). The function uses the
   project's service-role key only on the server; do not add that key to the
   website.
10. In `public.profiles`, ensure each admin has a row whose `id` matches that
   user's Supabase Auth UUID and whose `role` is `admin`. Do not allow users to
   change their own `role`.
11. Serve the site over localhost or HTTPS so the browser can access the camera.

Scans before 7:00 AM Asia/Colombo are recorded as `early`; scans at or after
7:00 AM are recorded as `late`. Attendance is limited to one record per student
per Colombo-local calendar day.

## Populate existing student display names

Apply `supabase/migrations/202611290002_sync_student_display_names.sql` in the
project SQL Editor. It matches `auth.users.email` to `public.students.email`
and copies `students.full_name` into the Auth user's `full_name`, `name`, and
`display_name` metadata fields. Run it again after adding or updating student
names to synchronize existing users.
