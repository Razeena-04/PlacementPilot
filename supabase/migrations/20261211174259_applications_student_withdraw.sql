/*
# Allow students to withdraw (delete) their own applications

1. Plain-English explanation
   The student UI offers a "withdraw application" action, but no row security
   policy permitted students to delete their own application rows, so the
   delete silently did nothing. This adds that permission, strictly limited
   to the student's own applications and only while the status is still
   'applied' — once an admin has moved an application to shortlisted,
   selected or rejected, it can no longer be withdrawn.

2. Modified Tables
   - `applications`: new DELETE policy "applications_delete_own" for
     authenticated users, using ownership + status check. The existing admin
     delete policy is unchanged.

3. Security
   - Only the owning student can delete; the row must be in 'applied' status.
   - No grants change needed (DELETE on applications was already granted to
     authenticated; policies decide which rows).

4. Notes
   - WITH CHECK is not used for DELETE policies (Postgres ignores it);
     the status guard lives in the USING clause.
*/

DROP POLICY IF EXISTS "applications_delete_own" ON public.applications;
CREATE POLICY "applications_delete_own" ON public.applications
FOR DELETE TO authenticated
USING ((select auth.uid()) = student_id AND status = 'applied');
