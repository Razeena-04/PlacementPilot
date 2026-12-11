# PlacementPilot — Smart Campus Placement Management System

A full-stack campus placement platform: students register, build a placement profile, browse company openings, get automatic eligibility checks, and track applications from *Applied* to *Selected*. A separate admin console lets the placement cell post openings and manage the pipeline.

Built with **React + TypeScript + Tailwind CSS** on the frontend and **Supabase (PostgreSQL + Auth + Row Level Security)** on the backend. Charts by **Recharts**, icons by **Lucide**.

---

## Features

### Students
- Email/password registration and login (Supabase Auth), protected routes
- Profile management: name, register number, department, CGPA, graduation year, skills
- Dashboard with live stats (open jobs, applications, shortlisted, selected), an application-status pie chart, a pipeline bar chart, recent activity and skill-matched job recommendations — all computed from real database records
- Job board with search, department filter and open/closed toggle
- **Eligibility checker** — an application is blocked with a clear reason when the deadline has passed, the department isn't eligible, or the CGPA cutoff isn't met; duplicate applications are prevented both in the UI and by a database constraint
- Application history with status tabs, dates, and the ability to withdraw

### Admin (placement cell)
- Admin role, granted at signup when the email is on the admin allowlist
- Overview with placement rate, application funnel and top companies
- Create / edit / delete job openings
- Review all applications and update status (applied → shortlisted → selected / rejected)
- Searchable student directory with per-student application detail

### Security
- Row Level Security on every table
- Students read/update **only their own profile**; the `role` column is protected by a column-level grant so a student cannot promote themselves
- Students create/read only their own applications
- Only admins can create/edit/delete jobs and change application statuses (enforced by RLS policies + the `is_admin()` helper — not just hidden in the UI)
- The database rejects duplicate applications via a unique constraint

---

## Database schema

```
profiles (id = auth.users.id, PK, FK → auth.users)
  email, full_name, register_number, department, cgpa, graduation_year,
  skills text[], role ('student' | 'admin'), created_at, updated_at

jobs (id, PK)
  title, company, description, required_skills text[],
  eligible_departments text[], min_cgpa, package_lpa, deadline,
  is_active, created_at, updated_at

applications (id, PK)
  job_id FK → jobs (ON DELETE CASCADE)
  student_id FK → profiles (ON DELETE CASCADE)
  status ('applied'|'shortlisted'|'selected'|'rejected'),
  applied_at, updated_at
  UNIQUE (job_id, student_id)   ← duplicate protection

admin_emails (email, PK)         ← allowlist granting the admin role at signup
```

All timestamps are `timestamptz`, `updated_at` is maintained by triggers, and a trigger on `auth.users` creates the profile row (with the correct role) whenever someone signs up.

## Row Level Security policies

| Table | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| `profiles` | any authenticated user (admins need the student list) | own row only | own row only, role column excluded via grant | admin only |
| `jobs` | any authenticated user | admin only | admin only | admin only |
| `applications` | own rows or admin | own row only (`auth.uid() = student_id`) | admin only, status column via grant | admin only |
| `admin_emails` | authenticated | — | — | — |

The `is_admin()` SECURITY DEFINER function checks `profiles.role` for `auth.uid()` and is not executable by anonymous callers.

---

## Setup instructions

The Supabase project, schema, policies, and 12 sample job listings are already provisioned and the app is ready to run. The schema and policies live in the applied migration `create_placementpilot_schema`; the SQL in it can be replayed on a fresh Supabase project if you ever migrate.

### Run locally
```bash
npm install
npm run dev
```
Environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) are pre-configured.

### Make someone an admin
1. Add their email to the allowlist (Dashboard → SQL editor):
   ```sql
   INSERT INTO admin_emails (email) VALUES ('admin@placementpilot.edu');
   ```
2. They sign up at `/register` with **that exact email** — the signup trigger assigns the `admin` role automatically.

The demo seed already includes `admin@placementpilot.edu`, so signing up with that email today yields an admin account.

> An existing user can also be promoted directly: `UPDATE profiles SET role='admin' WHERE email='…';`

---

## Demo walkthrough (interview script)

1. **Student signup** — register at `/register` as e.g. `asha@college.edu` / any 8+ char password. You land on the dashboard; a banner prompts you to complete your profile.
2. **Profile** — open *My Profile*, set department `CSE`, CGPA `8.2`, add skills (React, Python). Save — a success notification confirms it.
3. **Job board** — browse 12 seeded openings from fictional companies. Search "python", filter by department, notice cards show days remaining and package.
4. **Eligibility** — some cards show *Not eligible* with the exact reason (CGPA cutoff, department, closed deadline). Eligible cards show *View & apply*.
5. **Apply** — apply to two jobs; the card flips to *Application submitted*. Try noticing the duplicate guard: applications are unique per (student, job) at the database level.
6. **Track** — *My Applications* shows both with status tabs and dates; withdraw one if you like.
7. **Admin** — sign out, register/sign in as `admin@placementpilot.edu`. The admin console shows placement stats computed from your activity. Post a new opening, edit it, review the student's applications and move one to *shortlisted* → *selected*.
8. **Student sees it live** — sign back in as the student: the dashboard stats, chart and activity feed reflect the admin's changes.
9. **Access control** — as a student, navigating to `/admin` redirects to the student dashboard; admin-only operations are blocked by RLS even if the UI were bypassed.

---

## Project structure

```
src/
  lib/
    supabase.ts     — Supabase client singleton
    types.ts        — shared TypeScript types + constants
    api.ts          — all database operations (UI never calls Supabase directly)
    utils.ts        — eligibility rules, date/status formatting helpers
  context/
    AuthContext.tsx — session + profile state, auth listener
    ToastContext.tsx— success/error notifications
  components/
    layout/         — app shell (sidebar), page header
    ui/             — Modal, TagInput, Loading/EmptyState
    admin/          — JobForm (create + edit)
  pages/
    Landing, Login, Register
    student/        — Dashboard, Jobs, Applications, Profile
    admin/          — Dashboard, AdminJobs, AdminApplications, AdminStudents
  App.tsx           — routing + route guards (protected, admin-only)
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |

---

*All people and companies in the sample data are fictional.*
