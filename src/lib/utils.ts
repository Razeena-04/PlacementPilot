import type { ApplicationStatus, Job, Profile } from './types';

/** Result of the eligibility check for a student applying to a job. */
export interface EligibilityResult {
  eligible: boolean;
  reasons: string[];
}

/**
 * Business rules for internship/placement eligibility.
 * Pure function so it can be unit-reasoned about and reused by both the
 * job card UI and the apply action.
 */
export function checkEligibility(job: Job, profile: Profile | null): EligibilityResult {
  const reasons: string[] = [];

  if (!profile) {
    return { eligible: false, reasons: ['Complete your profile before applying.'] };
  }

  const today = new Date().toISOString().slice(0, 10);
  if (job.deadline < today) {
    reasons.push(`Application deadline passed (${formatDate(job.deadline)}).`);
  }

  if (job.eligible_departments.length > 0 && profile.department) {
    if (!job.eligible_departments.includes(profile.department)) {
      reasons.push(
        `Your department (${profile.department}) is not eligible. Open to: ${job.eligible_departments.join(', ')}.`
      );
    }
  }

  if (job.min_cgpa > 0) {
    if (profile.cgpa == null) {
      reasons.push('Add your CGPA to your profile to be considered.');
    } else if (profile.cgpa < job.min_cgpa) {
      reasons.push(`Minimum CGPA is ${job.min_cgpa.toFixed(2)} (yours: ${profile.cgpa.toFixed(2)}).`);
    }
  }

  return { eligible: reasons.length === 0, reasons };
}

export function statusColor(status: ApplicationStatus): string {
  switch (status) {
    case 'applied':
      return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
    case 'shortlisted':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    case 'selected':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    case 'rejected':
      return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
  }
}

export function formatDate(iso: string): string {
  return new Date(iso + (iso.length === 10 ? 'T00:00:00' : '')).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadline = new Date(dateStr + 'T00:00:00');
  return Math.round((deadline.getTime() - today.getTime()) / 86_400_000);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
}
