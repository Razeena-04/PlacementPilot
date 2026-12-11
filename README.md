# 🎓 PlacementPilot — Smart Campus Placement Management System

A modern full-stack **Campus Placement Management System** built using **React, TypeScript, Tailwind CSS, and Supabase**.

This project simplifies the placement process for students and college administrators, with eligibility checking, application tracking, role-based dashboards, and database-level security.

🔗 **Live Demo:** [placement-pilot-woad-xi.vercel.app](https://placement-pilot-woad-xi.vercel.app/)

💻 **GitHub:** [Razeena-04/PlacementPilot](https://github.com/Razeena-04/PlacementPilot)

---

## 🌟 Features

### 👩‍🎓 Student Module

- 🔐 Student Registration & Secure Login
- 👤 Profile Management (Department, CGPA, Skills, Graduation Year)
- 📊 Dashboard with Placement Statistics & Charts
- 🔍 Browse & Search Job Opportunities
- ✅ Automatic Eligibility Check (CGPA, Department, Deadline)
- 📝 Apply for Jobs with Duplicate Application Prevention
- 📌 Track Application Status & Withdraw Applications

### 🧑‍💼 Admin Module

- 🛠️ Dedicated Administrator Dashboard
- ➕ Create, Edit & Delete Job Postings
- 📥 View & Manage Student Applications
- 🔄 Update Status: Applied → Shortlisted → Selected / Rejected
- 🔎 Search & View Student Profiles
- 📈 Monitor Placement Statistics & Progress

### 🔒 Security

- Supabase Authentication
- Row Level Security (RLS) Policies
- Role-Based Access Control (Student / Admin)
- Database-Level Duplicate Application Prevention
- Protected Routes & Admin-Only Operations

---

## 🛠️ Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Styling | Tailwind CSS |
| Backend & Database | Supabase, PostgreSQL |
| Authentication | Supabase Auth |
| Charts | Recharts |
| Icons | Lucide React |
| Build Tool | Vite |
| Deployment | Vercel |

---

## 📂 Project Structure

```
📁 PlacementPilot
│
├── src/
│   ├── components/
│   │   ├── admin/      → Admin components
│   │   ├── layout/     → Layout components
│   │   └── ui/         → Reusable UI components
│   ├── context/        → Auth & global state
│   ├── lib/            → Supabase client & helpers
│   ├── pages/
│   │   ├── admin/      → Admin pages
│   │   └── student/    → Student pages
│   ├── App.tsx
│   └── main.tsx
├── supabase/           → Database setup files
├── public/
├── package.json
└── vite.config.ts
```

---

## 🗄️ Database Structure

| Table | Description |
|---|---|
| `profiles` | Student and administrator profile information |
| `jobs` | Job openings, eligibility criteria, and company details |
| `applications` | Student applications and their statuses |
| `admin_emails` | Administrator email allowlist |

---

## ⚙️ How It Works

1. A student registers and completes their profile.
2. The student browses jobs, and eligibility is checked automatically.
3. The student applies, and duplicate applications are blocked by the database.
4. The admin reviews applications and updates their status.
5. The student sees the updated status on their dashboard in real time.

---

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- A Supabase project

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Razeena-04/PlacementPilot.git
cd PlacementPilot

# 2. Install dependencies
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

> ⚠️ Never commit your `.env` file or private credentials to GitHub.

### Run the Project

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

---

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates a production build |
| `npm run typecheck` | Runs TypeScript checks |
| `npm run lint` | Runs ESLint |

---

## 🎯 Purpose of This Project

This project was created to:

- Practice full-stack web development
- Learn authentication and role-based access control
- Understand database design with PostgreSQL and RLS policies
- Build dynamic, data-driven dashboards
- Create a portfolio-ready, real-world application

---

## 🔮 Future Improvements

- 🤖 AI-Powered Job Recommendations
- 📄 Resume Analysis & Skill Matching
- 📧 Email Notifications for Application Updates
- 📊 Placement Analytics & Downloadable Reports
- 🗓️ Interview Scheduling & Preparation Resources

---

## 👩‍💻 Author

**Razeena R**

B.Tech Artificial Intelligence and Data Science

🐙 GitHub: [@Razeena-04](https://github.com/Razeena-04)

---

*PlacementPilot is an academic portfolio project. Sample student and company information used in demonstration data is fictional.*
