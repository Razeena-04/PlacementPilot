/*
# Optimize RLS policies: cache auth.uid() per statement

1. Plain-English explanation
   The row security policies called auth.uid() for every row being checked.
   Wrapping the call in a select subquery makes Postgres evaluate it once per
   query instead of once per row, which is the Supabase-recommended pattern.

2. Modified Tables
   - `profiles`: policies profiles_update_own and profiles_insert_own now
     cache auth.uid(). Behavior is unchanged.
   - `applications`: policies applications_select_own_or_admin and
     applications_insert_own now cache auth.uid(). Behavior is unchanged.

3. Security
   - No changes to who can access what — identical predicates, same roles.
*/

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
FOR UPDATE TO authenticated
USING ((select auth.uid()) = id)
WITH CHECK (
  (select auth.uid()) = id
  AND role = (SELECT p.role FROM public.profiles p WHERE p.id = (select auth.uid()))
);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
FOR INSERT TO authenticated
WITH CHECK ((select auth.uid()) = id);

DROP POLICY IF EXISTS "applications_select_own_or_admin" ON public.applications;
CREATE POLICY "applications_select_own_or_admin" ON public.applications
FOR SELECT TO authenticated
USING ((select auth.uid()) = student_id OR public.is_admin());

DROP POLICY IF EXISTS "applications_insert_own" ON public.applications;
CREATE POLICY "applications_insert_own" ON public.applications
FOR INSERT TO authenticated
WITH CHECK ((select auth.uid()) = student_id);
