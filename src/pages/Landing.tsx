import { Link } from 'react-router-dom';
import {
  Plane,
  Briefcase,
  BarChart3,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Zap,
} from 'lucide-react';

const features = [
  {
    icon: Briefcase,
    title: 'Curated job board',
    text: 'Company openings with clear eligibility: department, CGPA cutoff and deadlines at a glance.',
  },
  {
    icon: CheckCircle2,
    title: 'Instant eligibility check',
    text: 'Know exactly why you can or cannot apply before you submit — no guessing.',
  },
  {
    icon: BarChart3,
    title: 'Live application tracking',
    text: 'Applied, shortlisted, selected, rejected — every status change shows up on your dashboard instantly.',
  },
  {
    icon: ShieldCheck,
    title: 'Admin placement console',
    text: 'Placement cell posts openings, reviews applications and drives students to offers.',
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      <header className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-gradient-to-br from-peacock-400 to-cyan-600 p-2 shadow-glow-cyan">
            <Plane size={20} className="text-navy-950" />
          </div>
          <span className="font-display text-lg font-bold text-white">PlacementPilot</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-secondary !px-4 !py-2">
            Sign in
          </Link>
          <Link to="/register" className="btn-primary !px-4 !py-2">
            Get started
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 pb-20">
        <section className="text-center py-16 md:py-24">
          <div className="inline-flex items-center gap-2 rounded-full border border-peacock-400/30 bg-peacock-500/10 px-4 py-1.5 text-xs font-semibold text-peacock-300 mb-6">
            <Zap size={13} />
            Smart Campus Placement Management
          </div>
          <h1 className="font-display text-4xl md:text-6xl font-bold leading-[1.1] mb-6">
            From campus to career,
            <br />
            <span className="bg-gradient-to-r from-peacock-300 to-cyan-400 bg-clip-text text-transparent">
              on autopilot.
            </span>
          </h1>
          <p className="max-w-2xl mx-auto text-slate-400 text-lg leading-relaxed mb-8">
            PlacementPilot connects students with campus recruiters, checks eligibility
            automatically, and tracks every application from first click to offer letter.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn-primary !px-7 !py-3 text-base">
              Create student account
              <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-secondary !px-7 !py-3 text-base">
              Sign in
            </Link>
          </div>
        </section>

        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f) => (
            <div
              key={f.title}
              className="glass-card p-6 transition hover:border-peacock-400/40 hover:-translate-y-1 duration-300"
            >
              <div className="rounded-xl bg-peacock-500/15 border border-peacock-400/25 p-2.5 w-fit mb-4">
                <f.icon size={20} className="text-peacock-300" />
              </div>
              <h3 className="text-base font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.text}</p>
            </div>
          ))}
        </section>

        <section className="glass-card mt-16 p-8 md:p-10">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '1', title: 'Sign up', text: 'Create a student account with your college email and complete your placement profile — department, CGPA and skills.' },
              { step: '2', title: 'Browse & apply', text: 'Filter openings by company, role and package. The eligibility checker confirms instantly whether you can apply.' },
              { step: '3', title: 'Track to offer', text: 'Watch your applications move from applied to shortlisted to selected, right on your dashboard.' },
            ].map((s) => (
              <div key={s.step} className="flex gap-4">
                <div className="shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-peacock-400 to-cyan-600 flex items-center justify-center font-display font-bold text-navy-950">
                  {s.step}
                </div>
                <div>
                  <h3 className="font-semibold mb-1.5">{s.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5 py-8 text-center text-xs text-slate-500">
        PlacementPilot — Smart Campus Placement Management System
      </footer>
    </div>
  );
}
