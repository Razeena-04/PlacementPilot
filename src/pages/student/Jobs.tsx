import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Building2,
  IndianRupee,
  Calendar,
  GraduationCap,
  CheckCircle2,
  XCircle,
  Loader2,
  MapPin,
} from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader';
import Modal from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/Loading';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { applyToJob, listApplications, listJobs } from '../../lib/api';
import type { ApplicationWithJoins } from '../../lib/api';
import type { Job } from '../../lib/types';
import { DEPARTMENTS } from '../../lib/types';
import { checkEligibility, daysUntil, formatDate } from '../../lib/utils';

export default function Jobs() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<ApplicationWithJoins[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [activeOnly, setActiveOnly] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applying, setApplying] = useState(false);

  async function loadData() {
    try {
      const [allJobs, apps] = await Promise.all([listJobs(), profile ? listApplications(profile.id) : []]);
      setJobs(allJobs);
      setApplications(apps);
    } catch (err) {
      console.error(err);
      toast('Could not load job openings.', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    (async () => { await loadData(); })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  const appliedJobIds = useMemo(
    () => new Set(applications.map((a) => a.job_id)),
    [applications]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((job) => {
      if (activeOnly && !job.is_active) return false;
      if (deptFilter !== 'all' && !job.eligible_departments.includes(deptFilter)) return false;
      if (!q) return true;
      return (
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.required_skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [jobs, search, deptFilter, activeOnly]);

  async function handleApply() {
    if (!selectedJob || !profile) return;
    setApplying(true);
    const result = await applyToJob(selectedJob.id, profile.id);
    setApplying(false);
    if (result.ok) {
      toast(`Application submitted to ${selectedJob.company}!`, 'success');
      setSelectedJob(null);
      await loadData();
    } else {
      toast(result.error ?? 'Could not submit your application.', 'error');
    }
  }

  return (
    <div>
      <PageHeader
        title="Job Openings"
        subtitle={`${filtered.length} opening${filtered.length !== 1 ? 's' : ''} on campus`}
      />

      {/* Search and filters */}
      <div className="glass-card p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            className="input-field !pl-10"
            placeholder="Search by role, company or skill…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-field sm:w-48"
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          aria-label="Filter by department"
        >
          <option value="all">All departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <button
          onClick={() => setActiveOnly((v) => !v)}
          className={`btn-secondary shrink-0 !py-2.5 ${activeOnly ? '!border-peacock-400/50 !text-peacock-300' : ''}`}
        >
          {activeOnly ? 'Open only' : 'Show all'}
        </button>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-56 bg-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card">
          <EmptyState
            icon={Search}
            title="No openings found"
            description="Try a different search term or clear the department filter."
          />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filtered.map((job) => {
            const eligibility = checkEligibility(job, profile);
            const applied = appliedJobIds.has(job.id);
            const closed = job.deadline < new Date().toISOString().slice(0, 10);
            const days = daysUntil(job.deadline);

            return (
              <article
                key={job.id}
                className="glass-card p-6 flex flex-col transition hover:border-white/20 hover:-translate-y-0.5 duration-300"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-peacock-500/30 to-cyan-500/20 border border-white/10 flex items-center justify-center font-display font-bold text-peacock-300 shrink-0">
                    {job.company.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-semibold text-white leading-snug">{job.title}</h2>
                    <p className="text-sm text-slate-400 flex items-center gap-1.5 mt-0.5">
                      <Building2 size={13} />
                      {job.company}
                    </p>
                  </div>
                  <span className={`shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${closed ? 'bg-slate-500/15 text-slate-400 border-slate-500/30' : days <= 7 ? 'bg-rose-500/15 text-rose-300 border-rose-500/30' : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'}`}>
                    {closed ? 'Closed' : `${days}d left`}
                  </span>
                </div>

                <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed mb-4">{job.description}</p>

                <div className="flex flex-wrap gap-2 mb-4 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/10 px-2.5 py-1 text-slate-300">
                    <IndianRupee size={12} className="text-emerald-300" />
                    {job.package_lpa} LPA
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/10 px-2.5 py-1 text-slate-300">
                    <GraduationCap size={12} className="text-peacock-300" />
                    CGPA {job.min_cgpa.toFixed(1)}+
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/10 px-2.5 py-1 text-slate-300">
                    <Calendar size={12} className="text-sky-300" />
                    {formatDate(job.deadline)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/10 px-2.5 py-1 text-slate-300">
                    <MapPin size={12} className="text-amber-300" />
                    {job.eligible_departments.length > 2
                      ? `${job.eligible_departments.slice(0, 2).join(', ')} +${job.eligible_departments.length - 2}`
                      : job.eligible_departments.join(', ')}
                  </span>
                </div>

                <div className="mt-auto">
                  {applied ? (
                    <div className="flex items-center justify-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-2.5 text-sm font-semibold text-sky-300">
                      <CheckCircle2 size={16} />
                      Application submitted
                    </div>
                  ) : !eligibility.eligible ? (
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-300 mb-1">
                        <XCircle size={13} />
                        Not eligible
                      </p>
                      <p className="text-[11px] text-slate-500 leading-snug">{eligibility.reasons[0]}</p>
                    </div>
                  ) : (
                    <button onClick={() => setSelectedJob(job)} className="btn-primary w-full">
                      View & apply
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Apply modal */}
      <Modal open={!!selectedJob} onClose={() => setSelectedJob(null)} title="Confirm application" wide>
        {selectedJob && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-peacock-500/30 to-cyan-500/20 border border-white/10 flex items-center justify-center font-display font-bold text-peacock-300">
                {selectedJob.company.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h4 className="font-semibold text-white">{selectedJob.title}</h4>
                <p className="text-sm text-slate-400">{selectedJob.company}</p>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed mb-4">{selectedJob.description}</p>

            <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
              <div className="rounded-xl bg-white/[0.03] border border-white/5 px-4 py-3">
                <p className="text-xs text-slate-500 mb-0.5">Package</p>
                <p className="font-semibold text-emerald-300">{selectedJob.package_lpa} LPA</p>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/5 px-4 py-3">
                <p className="text-xs text-slate-500 mb-0.5">Deadline</p>
                <p className="font-semibold text-white">{formatDate(selectedJob.deadline)}</p>
              </div>
            </div>

            <div className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Required skills</p>
              <div className="flex flex-wrap gap-1.5">
                {selectedJob.required_skills.map((s) => (
                  <span key={s} className="rounded-lg bg-peacock-500/15 border border-peacock-400/25 px-2.5 py-1 text-xs text-peacock-300">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200 mb-6">
              <CheckCircle2 size={16} className="shrink-0" />
              You meet all eligibility requirements for this role.
            </div>

            <div className="flex gap-3">
              <button onClick={() => setSelectedJob(null)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button onClick={handleApply} disabled={applying} className="btn-primary flex-1">
                {applying ? <Loader2 size={16} className="animate-spin" /> : null}
                {applying ? 'Submitting…' : 'Submit application'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
