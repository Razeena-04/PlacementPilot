import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Users, FileText, Award, ArrowRight, Building2 } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import PageHeader from '../../components/layout/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { listApplications, listJobs, listStudents, type ApplicationWithJoins } from '../../lib/api';
import type { ApplicationStatus, Job, Profile } from '../../lib/types';
import { statusColor, formatDate } from '../../lib/utils';

const COLORS: Record<ApplicationStatus, string> = {
  applied: '#38bdf8',
  shortlisted: '#fbbf24',
  selected: '#34d399',
  rejected: '#fb7185',
};

const LABELS: Record<ApplicationStatus, string> = {
  applied: 'Applied',
  shortlisted: 'Shortlisted',
  selected: 'Selected',
  rejected: 'Rejected',
};

export default function AdminDashboard() {
  const { profile } = useAuth();
  const [apps, setApps] = useState<ApplicationWithJoins[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [students, setStudents] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [a, j, s] = await Promise.all([listApplications(), listJobs(), listStudents()]);
        setApps(a);
        setJobs(j);
        setStudents(s);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const stats = useMemo(() => {
    const byStatus = (s: ApplicationStatus) => apps.filter((a) => a.status === s).length;
    const placedStudentIds = new Set(apps.filter((a) => a.status === 'selected').map((a) => a.student_id));
    return {
      jobs: jobs.length,
      activeJobs: jobs.filter((j) => j.is_active).length,
      students: students.length,
      apps: apps.length,
      selected: byStatus('selected'),
      shortlisted: byStatus('shortlisted'),
      rejected: byStatus('rejected'),
      applied: byStatus('applied'),
      placementRate: students.length ? Math.round((placedStudentIds.size / students.length) * 100) : 0,
    };
  }, [apps, jobs, students]);

  const pieData = (['applied', 'shortlisted', 'selected', 'rejected'] as ApplicationStatus[])
    .map((s) => ({ name: LABELS[s], value: stats[s] }))
    .filter((d) => d.value > 0);

  const topCompanies = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of apps) {
      const company = a.jobs?.company;
      if (company) counts.set(company, (counts.get(company) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [apps]);

  if (loading) {
    return (
      <div>
        <div className="h-10 w-64 bg-white/5 rounded-xl animate-pulse mb-8" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={`Placement overview`}
        subtitle={`Signed in as admin (${profile?.email})`}
        action={
          <Link to="/admin/jobs" className="btn-primary">
            Manage jobs
            <ArrowRight size={16} />
          </Link>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: Briefcase, label: 'Job openings', value: stats.activeJobs, sub: `${stats.jobs} total`, accent: 'border-sky-500/30 bg-sky-500/10 text-sky-300' },
          { icon: Users, label: 'Students', value: stats.students, sub: 'registered', accent: 'border-peacock-400/30 bg-peacock-500/10 text-peacock-300' },
          { icon: FileText, label: 'Applications', value: stats.apps, sub: 'all time', accent: 'border-amber-500/30 bg-amber-500/10 text-amber-300' },
          { icon: Award, label: 'Placement rate', value: `${stats.placementRate}%`, sub: `${stats.selected} offer${stats.selected !== 1 ? 's' : ''}`, accent: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' },
        ].map(({ icon: Icon, label, value, sub, accent }) => (
          <div key={label} className="glass-card p-5 transition hover:-translate-y-0.5 duration-300">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</span>
              <div className={`rounded-lg p-2 border ${accent}`}>
                <Icon size={16} />
              </div>
            </div>
            <p className="font-display text-3xl font-bold text-white">{value}</p>
            <p className="text-xs text-slate-500 mt-1">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="glass-card p-6">
          <h2 className="text-base font-semibold mb-4">Applications by status</h2>
          {pieData.length === 0 ? (
            <p className="text-sm text-slate-500 py-10 text-center">No applications yet. They will appear here as students apply.</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={4} strokeWidth={0}>
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={COLORS[entry.name.toLowerCase() as ApplicationStatus]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#0d1730', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#e2e8f0' }} />
                <Legend formatter={(value) => <span className="text-xs text-slate-400">{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="glass-card p-6">
          <h2 className="text-base font-semibold mb-4">Top companies by applications</h2>
          {topCompanies.length === 0 ? (
            <p className="text-sm text-slate-500 py-10 text-center">No application data yet.</p>
          ) : (
            <ul className="space-y-3">
              {topCompanies.map(([company, count], idx) => (
                <li key={company} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
                    {company.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <span className="text-sm font-medium text-white truncate">{company}</span>
                      <span className="text-xs text-slate-500 shrink-0">{count} application{count !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-peacock-400 to-cyan-500 transition-all duration-500"
                        style={{ width: `${(count / topCompanies[0][1]) * 100}%` }}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Latest applications */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold">Latest applications</h2>
          <Link to="/admin/applications" className="text-xs font-semibold text-peacock-300 hover:text-peacock-400 transition">
            Review all
          </Link>
        </div>
        {apps.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">No applications yet.</p>
        ) : (
          <ul className="divide-y divide-white/5">
            {apps.slice(0, 6).map((a) => (
              <li key={a.id} className="flex items-center gap-3 py-3">
                <div className="w-9 h-9 rounded-full bg-peacock-500/15 border border-peacock-400/25 flex items-center justify-center text-xs font-bold text-peacock-300 shrink-0">
                  {a.profiles?.full_name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white truncate">
                    {a.profiles?.full_name} <span className="text-slate-500 font-normal">applied to</span> {a.jobs?.title}
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Building2 size={11} />
                    {a.jobs?.company} · {formatDate(a.applied_at)}
                  </p>
                </div>
                <span className={`shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full border capitalize ${statusColor(a.status)}`}>
                  {a.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
