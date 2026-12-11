import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  FileText,
  Award,
  Clock,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import PageHeader from '../../components/layout/PageHeader';
import { EmptyState } from '../../components/ui/Loading';
import { useAuth } from '../../context/AuthContext';
import { listApplications, listJobs, type ApplicationWithJoins } from '../../lib/api';
import type { ApplicationStatus, Job } from '../../lib/types';
import { checkEligibility, formatDate, statusColor, daysUntil } from '../../lib/utils';

const PIE_COLORS: Record<ApplicationStatus, string> = {
  applied: '#38bdf8',
  shortlisted: '#fbbf24',
  selected: '#34d399',
  rejected: '#fb7185',
};

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  applied: 'Applied',
  shortlisted: 'Shortlisted',
  selected: 'Selected',
  rejected: 'Rejected',
};

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof Briefcase;
  label: string;
  value: number | string;
  accent: string;
}) {
  return (
    <div className="glass-card p-5 transition hover:-translate-y-0.5 hover:border-white/20 duration-300">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</span>
        <div className={`rounded-lg p-2 border ${accent}`}>
          <Icon size={16} />
        </div>
      </div>
      <p className="font-display text-3xl font-bold text-white">{value}</p>
    </div>
  );
}

export default function StudentDashboard() {
  const { profile } = useAuth();
  const [applications, setApplications] = useState<ApplicationWithJoins[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      if (!profile) return;
      try {
        const [apps, allJobs] = await Promise.all([listApplications(profile.id), listJobs()]);
        setApplications(apps);
        setJobs(allJobs);
      } catch (err) {
        console.error(err);
        setError('Could not load your dashboard data. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    })();
  }, [profile]);

  const stats = useMemo(() => {
    const byStatus = (s: ApplicationStatus) => applications.filter((a) => a.status === s).length;
    return {
      totalJobs: jobs.filter((j) => j.is_active).length,
      totalApps: applications.length,
      shortlisted: byStatus('shortlisted'),
      selected: byStatus('selected'),
      rejected: byStatus('rejected'),
      applied: byStatus('applied'),
    };
  }, [applications, jobs]);

  const pieData = (['applied', 'shortlisted', 'selected', 'rejected'] as ApplicationStatus[])
    .map((status) => ({ name: STATUS_LABELS[status], value: stats[status] }))
    .filter((d) => d.value > 0);

  const skillMatch = useMemo(() => {
    if (!profile) return 0;
    const mine = new Set(profile.skills.map((s) => s.toLowerCase()));
    const withMatch = jobs.filter(
      (j) => j.is_active && j.required_skills.some((s) => mine.has(s.toLowerCase()))
    ).length;
    return withMatch;
  }, [jobs, profile]);

  const recommendedJobs = useMemo(() => {
    if (!profile) return [];
    return jobs
      .filter((j) => j.is_active && !applications.some((a) => a.job_id === j.id))
      .filter((j) => checkEligibility(j, profile).eligible)
      .sort((a, b) => {
        const mine = new Set(profile.skills.map((s) => s.toLowerCase()));
        const matchA = a.required_skills.filter((s) => mine.has(s.toLowerCase())).length;
        const matchB = b.required_skills.filter((s) => mine.has(s.toLowerCase())).length;
        if (matchB !== matchA) return matchB - matchA;
        return a.deadline.localeCompare(b.deadline);
      })
      .slice(0, 4);
  }, [jobs, applications, profile]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-64 bg-white/5 rounded-xl animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <div className="glass-card p-6 text-rose-300 text-sm">{error}</div>;
  }

  const firstName = profile?.full_name.split(' ')[0] ?? 'there';
  const profileIncomplete = !profile?.department || profile?.cgpa == null;

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        subtitle="Here is your placement journey at a glance."
        action={
          <Link to="/jobs" className="btn-primary">
            Browse jobs
            <ArrowRight size={16} />
          </Link>
        }
      />

      {profileIncomplete && (
        <Link
          to="/profile"
          className="glass-card flex items-center gap-3 px-5 py-4 mb-6 border-amber-500/30 bg-amber-500/10 transition hover:border-amber-400/50"
        >
          <Clock size={20} className="text-amber-300 shrink-0" />
          <p className="text-sm text-amber-200 flex-1">
            Complete your profile (department and CGPA) so the eligibility checker can match you
            with openings.
          </p>
          <ArrowRight size={16} className="text-amber-300 shrink-0" />
        </Link>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Briefcase} label="Open Jobs" value={stats.totalJobs} accent="border-sky-500/30 bg-sky-500/10 text-sky-300" />
        <StatCard icon={FileText} label="Applications" value={stats.totalApps} accent="border-peacock-400/30 bg-peacock-500/10 text-peacock-300" />
        <StatCard icon={Clock} label="Shortlisted" value={stats.shortlisted} accent="border-amber-500/30 bg-amber-500/10 text-amber-300" />
        <StatCard icon={Award} label="Selected" value={stats.selected} accent="border-emerald-500/30 bg-emerald-500/10 text-emerald-300" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Application status chart */}
        <div className="glass-card p-6">
          <h2 className="text-base font-semibold mb-4">Application status</h2>
          {pieData.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No applications yet"
              description="Apply to your first job and your status chart will appear here."
            />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  strokeWidth={0}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={PIE_COLORS[entry.name.toLowerCase() as ApplicationStatus]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: '#0d1730',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 12,
                    color: '#e2e8f0',
                  }}
                />
                <Legend formatter={(value) => <span className="text-xs text-slate-400">{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Status overview bar chart */}
        <div className="glass-card p-6">
          <h2 className="text-base font-semibold mb-4">Pipeline overview</h2>
          {applications.length === 0 ? (
            <EmptyState
              icon={TrendingUp}
              title="Track your progress"
              description="Once you apply, this chart tracks each stage of your pipeline."
            />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={pieData} barSize={28}>
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} width={28} />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{
                    background: '#0d1730',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 12,
                    color: '#e2e8f0',
                  }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={PIE_COLORS[entry.name.toLowerCase() as ApplicationStatus]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent activity */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold">Recent activity</h2>
            <Link to="/applications" className="text-xs font-semibold text-peacock-300 hover:text-peacock-400 transition">
              View all
            </Link>
          </div>
          {applications.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="Nothing here yet"
              description="Your applications will show up here as soon as you apply."
            />
          ) : (
            <ul className="space-y-3">
              {applications.slice(0, 5).map((a) => (
                <li key={a.id} className="flex items-center gap-3 rounded-xl bg-white/[0.03] border border-white/5 px-4 py-3">
                  <div className="w-9 h-9 rounded-lg bg-peacock-500/15 border border-peacock-400/25 flex items-center justify-center text-xs font-bold text-peacock-300 shrink-0">
                    {a.jobs?.company.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-white truncate">{a.jobs?.title}</p>
                    <p className="text-xs text-slate-500">
                      {a.jobs?.company} · {formatDate(a.applied_at)}
                    </p>
                  </div>
                  <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border capitalize ${statusColor(a.status)}`}>
                    {a.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recommended jobs */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold">Recommended for you</h2>
            <Link to="/jobs" className="text-xs font-semibold text-peacock-300 hover:text-peacock-400 transition">
              View all
            </Link>
          </div>
          {recommendedJobs.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No recommendations"
              description="You have applied to everything you are eligible for — check back later for new openings."
            />
          ) : (
            <ul className="space-y-3">
              {recommendedJobs.map((job) => (
                <li key={job.id}>
                  <Link
                    to="/jobs"
                    className="flex items-center gap-3 rounded-xl bg-white/[0.03] border border-white/5 px-4 py-3 transition hover:border-peacock-400/40 hover:bg-white/[0.06]"
                  >
                    <div className="w-9 h-9 rounded-lg bg-cyan-500/15 border border-cyan-400/25 flex items-center justify-center text-xs font-bold text-cyan-300 shrink-0">
                      {job.company.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white truncate">{job.title}</p>
                      <p className="text-xs text-slate-500">
                        {job.company} · {job.package_lpa} LPA ·{' '}
                        {daysUntil(job.deadline) >= 0 ? `closes in ${daysUntil(job.deadline)}d` : 'closed'}
                      </p>
                    </div>
                    <ArrowRight size={15} className="text-slate-500 shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {skillMatch > 0 && (
            <p className="mt-4 text-xs text-slate-500">
              {skillMatch} active opening{skillMatch > 1 ? 's' : ''} match your skills.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
