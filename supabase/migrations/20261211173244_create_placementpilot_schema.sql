/*
# PlacementPilot schema: profiles, jobs, applications

1. Plain-English explanation
   PlacementPilot is a campus placement management system. Students sign up,
   complete a profile (department, CGPA, skills), browse company job openings,
   and apply. An admin manages job openings and reviews student applications,
   marking them shortlisted / selected / rejected.

2. New Tables
   - `profiles` — one row per user (student or admin), keyed by auth user id.
     Columns: id (uuid, PK, same as auth.users.id), email, full_name,
     register_number, department, cgpa, graduation_year, skills (text array),
     role ('student' | 'admin'), created_at, updated_at.
   - `jobs` — company job openings. Columns: id, title, company, description,
     required_skills (text array), eligible_departments (text array),
     min_cgpa (numeric 3,2), package_lpa (numeric 5,2), deadline (date),
     is_active (boolean), created_at, updated_at.
   - `applications` — a student's application to a job. Columns: id, job_id
     (FK to jobs), student_id (FK to profiles), status
     ('applied'|'shortlisted'|'selected'|'rejected'), applied_at, updated_at.
     Unique constraint (job_id, student_id) prevents duplicate applications.
   - `admin_emails` — allowlist of emails that get the admin role at signup.

3. Modified Tables
   - Triggers keep `updated_at` current on profiles and jobs.
   - A trigger on auth.users creates a profile row at signup, choosing the
     'admin' role when the email is in the admin_emails allowlist.

4. Security
   - RLS enabled on all three tables.
   - profiles: users update only their own row, and only non-role columns
     (column-level grant protects `role`). Any authenticated user can read
     profiles (needed for admin student list and application context).
   - jobs: all authenticated users read; only admins write.
   - applications: students create/read only their own; admins read all and
     update the status column only.
   - `is_admin()` is a SECURITY DEFINER helper checking profiles.role.
   - Grants are scoped: students get UPDATE only on profile data columns and
     INSERT/SELECT on applications they own; admins get job write grants and
     status-only UPDATE on applications. service_role has full access.

5. Important Notes
   - To make a user an admin, insert their email into `admin_emails` BEFORE
     they sign up (or update profiles.role afterwards as a service role).
   - Every statement is idempotent; policies are dropped first so re-running
     this migration is safe.
*/

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL,
  register_number text,
  department text,
  cgpa numeric(4,2),
  graduation_year int,
  skills text[] NOT NULL DEFAULT '{}',
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('student','admin')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.is_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

CREATE TABLE IF NOT EXISTS admin_emails (
  email text PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS public.jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  company text NOT NULL,
  description text NOT NULL,
  required_skills text[] NOT NULL DEFAULT '{}',
  eligible_departments text[] NOT NULL DEFAULT '{}',
  min_cgpa numeric(3,2) NOT NULL DEFAULT 0,
  package_lpa numeric(5,2) NOT NULL,
  deadline date NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'applied' CHECK (status IN ('applied','shortlisted','selected','rejected')),
  applied_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (job_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_jobs_deadline ON public.jobs (deadline);
CREATE INDEX IF NOT EXISTS idx_jobs_active ON public.jobs (is_active);
CREATE INDEX IF NOT EXISTS idx_applications_student ON public.applications (student_id);
CREATE INDEX IF NOT EXISTS idx_applications_job ON public.applications (job_id);

CREATE OR REPLACE FUNCTION public.touch_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

DROP TRIGGER IF EXISTS trg_touch_profiles ON public.profiles;
CREATE TRIGGER trg_touch_profiles BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_touch_jobs ON public.jobs;
CREATE TRIGGER trg_touch_jobs BEFORE UPDATE ON public.jobs
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    CASE WHEN EXISTS (SELECT 1 FROM admin_emails WHERE email = lower(NEW.email)) THEN 'admin' ELSE 'student' END
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;

-- profiles: any authenticated user can read (admins need the student list);
-- writes are owner-scoped and the role column is protected by column grants.
DROP POLICY IF EXISTS "profiles_select_authenticated" ON public.profiles;
CREATE POLICY "profiles_select_authenticated" ON public.profiles
FOR SELECT TO authenticated
USING (true);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
FOR INSERT TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_admin_delete" ON public.profiles;
CREATE POLICY "profiles_admin_delete" ON public.profiles
FOR DELETE TO authenticated
USING (public.is_admin());

-- jobs
DROP POLICY IF EXISTS "jobs_read_authenticated" ON public.jobs;
CREATE POLICY "jobs_read_authenticated" ON public.jobs
FOR SELECT TO authenticated
USING (true);

DROP POLICY IF EXISTS "jobs_admin_insert" ON public.jobs;
CREATE POLICY "jobs_admin_insert" ON public.jobs
FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "jobs_admin_update" ON public.jobs;
CREATE POLICY "jobs_admin_update" ON public.jobs
FOR UPDATE TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "jobs_admin_delete" ON public.jobs;
CREATE POLICY "jobs_admin_delete" ON public.jobs
FOR DELETE TO authenticated
USING (public.is_admin());

-- applications
DROP POLICY IF EXISTS "applications_select_own_or_admin" ON public.applications;
CREATE POLICY "applications_select_own_or_admin" ON public.applications
FOR SELECT TO authenticated
USING (auth.uid() = student_id OR public.is_admin());

DROP POLICY IF EXISTS "applications_insert_own" ON public.applications;
CREATE POLICY "applications_insert_own" ON public.applications
FOR INSERT TO authenticated
WITH CHECK (auth.uid() = student_id);

DROP POLICY IF EXISTS "applications_admin_update" ON public.applications;
CREATE POLICY "applications_admin_update" ON public.applications
FOR UPDATE TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "applications_admin_delete" ON public.applications;
CREATE POLICY "applications_admin_delete" ON public.applications
FOR DELETE TO authenticated
USING (public.is_admin());

-- admin_emails: readable so the signup UI can hint at admin authorization;
-- writable only by service role / dashboard.
DROP POLICY IF EXISTS "admin_emails_select_authenticated" ON public.admin_emails;
CREATE POLICY "admin_emails_select_authenticated" ON public.admin_emails
FOR SELECT TO authenticated
USING (true);

-- Reads
GRANT SELECT ON public.profiles, public.jobs, public.applications TO authenticated;
GRANT SELECT ON public.admin_emails TO authenticated;

-- Students: update own profile (role column NOT granted) and create applications
GRANT UPDATE (full_name, register_number, department, cgpa, graduation_year, skills) ON public.profiles TO authenticated;
GRANT INSERT ON public.profiles TO authenticated;
GRANT INSERT ON public.applications TO authenticated;

-- Admins: manage jobs and application statuses
GRANT INSERT, UPDATE, DELETE ON public.jobs TO authenticated;
GRANT UPDATE (status) ON public.applications TO authenticated;
GRANT DELETE ON public.applications TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles, public.jobs, public.applications TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_emails TO service_role;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
