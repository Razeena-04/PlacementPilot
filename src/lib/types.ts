export type Role = 'student' | 'admin';

export type ApplicationStatus = 'applied' | 'shortlisted' | 'selected' | 'rejected';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  register_number: string | null;
  department: string | null;
  cgpa: number | null;
  graduation_year: number | null;
  skills: string[];
  role: Role;
  created_at: string;
  updated_at: string;
}

export interface ProfileUpdate {
  full_name?: string;
  register_number?: string | null;
  department?: string | null;
  cgpa?: number | null;
  graduation_year?: number | null;
  skills?: string[];
}

export interface Job {
  id: string;
  title: string;
  company: string;
  description: string;
  required_skills: string[];
  eligible_departments: string[];
  min_cgpa: number;
  package_lpa: number;
  deadline: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface JobInput {
  title: string;
  company: string;
  description: string;
  required_skills: string[];
  eligible_departments: string[];
  min_cgpa: number;
  package_lpa: number;
  deadline: string;
  is_active?: boolean;
}

export interface Application {
  id: string;
  job_id: string;
  student_id: string;
  status: ApplicationStatus;
  applied_at: string;
  updated_at: string;
  // Joined data (fetched explicitly via select('*, jobs(*), profiles(*)'))
  jobs?: Job;
  profiles?: Profile;
}

export const DEPARTMENTS = [
  'CSE',
  'IT',
  'ECE',
  'Electrical',
  'Mechanical',
  'Civil',
  'AI/ML',
] as const;

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'applied',
  'shortlisted',
  'selected',
  'rejected',
];
