# Project memory

## Product intent & audience

- **PlacementPilot** — Smart Campus Placement Management System: full-stack web app (React + TypeScript + Supabase, Vite) for managing student profiles, job listings, and placement applications with role-based access control.
- Two user roles: **students** (browse/apply to jobs, manage profile, track applications) and **admins** (manage jobs, review applications, admin dashboard). Admin access is tied to an allowlisted email (`admin@placementpilot.edu`), auto-assigned at registration.
- Aimed at campus placement workflows; includes demo/seed data for presentations/interviews (12 active sample jobs, demo students, demo applications).

## Brand personality & voice

- Professional, education/careers-oriented; clear, instructional tone (e.g., auth errors surfaced directly to users on the login page).
- Designed for demo-ability: polished enough to present in an interview setting.

## Visual design & UX direction

- JSX + Tailwind CSS, lucide-react icons (incl. logo), React hooks; charting library used in admin dashboard (accounts for larger bundle warning on build).
- Route-guarded areas: protected student and admin route groups.
- UX patterns in place: job search + filters, per-job eligibility checking, application submission with duplicate prevention (server-enforced unique constraint surfaced to user), application withdrawal (allowed only while status is "applied"), profile editing.
- Admin actions verify success and surface failures as errors rather than silently passing.
- Path alias `@/` → `src/` used for imports (per `.bolt/prompt`).

## Decisions, constraints & rationale

- Supabase handles auth, database, and row-level security; all permission rules tested and passing (students can only update own profile, see own applications; cannot self-promote to admin, create jobs, or change application statuses; unauthenticated access denied).
- Registration creates an instant session and auto-creates a profile row via trigger.
- Server enforces a password policy that rejects weak passwords — client login/register pages display these errors to users.
- Internal `is_admin` RPC callable by any signed-in user is intentional and harmless (reveals only the caller's own role).
- Strong preference against adding extra UI/icon/theme packages unless necessary (per `.bolt/prompt`).
- User prefers inspection-only workflows when asking for health checks: no file changes, no unnecessary token use, report-only output.

## Open questions & assumptions

- A visual/manual pass through the live preview is still recommended (code, data, and permissions verified; rendered pages not visually confirmed).
- Demo password for the admin account is user-set (not stored in memory); may want a memorable one before interviews — reset available on request.
- Bundle-size warning on production build (charting lib) accepted as non-blocking; could be split later if needed.
- README is assumed to document demo accounts and setup for presentation use.