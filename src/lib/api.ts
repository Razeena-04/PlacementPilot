import type { ApplicationStatus, Job, JobInput, Profile, ProfileUpdate } from './types';
import { supabase } from './supabase';

/**
 * All database access lives in this module — UI components never call
 * supabase directly, so queries stay testable and consistent.
 */

// ---------------------------------------------------------------------------
// Profiles
// ---------------------------------------------------------------------------

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateProfile(userId: string, updates: ProfileUpdate): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update({
      ...updates,
      ...(updates.cgpa != null ? { cgpa: Number(updates.cgpa) } : {}),
      ...(updates.graduation_year != null ? { graduation_year: Number(updates.graduation_year) } : {}),
    })
    .eq('id', userId);
  if (error) throw error;
}

export async function listStudents(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'student')
    .order('full_name');
  if (error) throw error;
  return data;
}

// ---------------------------------------------------------------------------
// Jobs
// ---------------------------------------------------------------------------

export async function listJobs(): Promise<Job[]> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .order('deadline', { ascending: true });
  if (error) throw error;
  return data;
}

export async function getJob(jobId: string): Promise<Job | null> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', jobId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function createJob(input: JobInput): Promise<void> {
  const { error } = await supabase.from('jobs').insert({
    ...input,
    min_cgpa: Number(input.min_cgpa),
    package_lpa: Number(input.package_lpa),
  });
  if (error) throw error;
}

export async function updateJob(jobId: string, input: JobInput): Promise<void> {
  const { data, error } = await supabase
    .from('jobs')
    .update({ ...input, min_cgpa: Number(input.min_cgpa), package_lpa: Number(input.package_lpa) })
    .eq('id', jobId)
    .select('id');
  if (!error && (!data || data.length === 0)) {
    throw new Error('Job not found or you do not have permission to edit it.');
  }
  if (error) throw error;
}

export async function deleteJob(jobId: string): Promise<void> {
  const { data, error } = await supabase.from('jobs').delete().eq('id', jobId).select('id');
  if (!error && (!data || data.length === 0)) {
    throw new Error('Job not found or you do not have permission to delete it.');
  }
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------

/** Applications with the related job and student profile joined in. */
export async function listApplications(studentId?: string): Promise<ApplicationWithJoins[]> {
  let query = supabase
    .from('applications')
    .select('*, jobs(*), profiles(*)')
    .order('applied_at', { ascending: false });
  if (studentId) query = query.eq('student_id', studentId);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export interface ApplicationWithJoins {
  id: string;
  job_id: string;
  student_id: string;
  status: ApplicationStatus;
  applied_at: string;
  updated_at: string;
  jobs: Job | null;
  profiles: Profile | null;
}

export interface ApplicationResult {
  ok: boolean;
  error?: string;
}

/**
 * Insert with duplicate protection: the database has a unique constraint on
 * (job_id, student_id), and we catch that specific error so the UI can show
 * a friendly message instead of a raw DB error.
 */
export async function applyToJob(jobId: string, studentId: string): Promise<ApplicationResult> {
  const { error } = await supabase
    .from('applications')
    .insert({ job_id: jobId, student_id: studentId });

  if (error) {
    if (error.code === '23505') {
      return { ok: false, error: 'You have already applied to this job.' };
    }
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function updateApplicationStatus(
  applicationId: string,
  status: ApplicationStatus
): Promise<void> {
  const { data, error } = await supabase
    .from('applications')
    .update({ status })
    .eq('id', applicationId)
    .select('id');
  // RLS-blocked updates return success with zero affected rows, so verify.
  if (!error && (!data || data.length === 0)) {
    throw new Error('Update was not applied — admin permissions required.');
  }
}

export async function deleteApplication(applicationId: string): Promise<void> {
  const { data, error } = await supabase
    .from('applications')
    .delete()
    .eq('id', applicationId)
    .select('id');
  // A blocked delete (e.g. application already shortlisted) returns success
  // with zero affected rows — surface that as an error, not silence.
  if (!error && (!data || data.length === 0)) {
    throw new Error('Application could not be withdrawn.');
  }
}
