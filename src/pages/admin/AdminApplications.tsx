import { useEffect, useMemo, useState } from 'react';
import { ClipboardList, Loader2, Search } from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader';
import { EmptyState } from '../../components/ui/Loading';
import { useToast } from '../../context/ToastContext';
import { listApplications, updateApplicationStatus, type ApplicationWithJoins } from '../../lib/api';
import type { ApplicationStatus } from '../../lib/types';
import { APPLICATION_STATUSES } from '../../lib/types';
import { formatDate, statusColor } from '../../lib/utils';

const TABS: (ApplicationStatus | 'all')[] = ['all', ...APPLICATION_STATUSES];

export default function AdminApplications() {
  const { toast } = useToast();
  const [apps, setApps] = useState<ApplicationWithJoins[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<ApplicationStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setApps(await listApplications());
      } catch (err) {
        console.error(err);
        toast('Could not load applications.', 'error');
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: apps.length };
    for (const s of APPLICATION_STATUSES) c[s] = apps.filter((a) => a.status === s).length;
    return c;
  }, [apps]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apps
      .filter((a) => (tab === 'all' ? true : a.status === tab))
      .filter((a) => {
        if (!q) return true;
        return (
          a.profiles?.full_name.toLowerCase().includes(q) ||
          a.jobs?.title.toLowerCase().includes(q) ||
          a.jobs?.company.toLowerCase().includes(q)
        );
      });
  }, [apps, tab, search]);

  async function handleStatusChange(appId: string, status: ApplicationStatus) {
    setUpdating(appId);
    try {
      await updateApplicationStatus(appId, status);
      setApps((list) => list.map((a) => (a.id === appId ? { ...a, status } : a)));
      toast(`Status updated to ${status}.`, 'success');
    } catch (err) {
      console.error(err);
      toast('Could not update the status. Are you signed in as an admin?', 'error');
    } finally {
      setUpdating(null);
    }
  }

  if (loading) {
    return (
      <div>
        <PageHeader title="Applications" />
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Applications"
        subtitle="Review student applications and move them through the pipeline."
      />

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            className="input-field !pl-10"
            placeholder="Search by student, role or company…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`shrink-0 rounded-xl px-4 py-2 text-sm font-medium capitalize transition border ${
              tab === t
                ? 'bg-peacock-500/15 text-peacock-300 border-peacock-400/40'
                : 'bg-white/[0.03] text-slate-400 border-white/10 hover:text-white hover:bg-white/[0.07]'
            }`}
          >
            {t === 'all' ? 'All' : t}
            <span className="ml-2 text-xs opacity-70">{counts[t] ?? 0}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="glass-card">
          <EmptyState
            icon={ClipboardList}
            title="No applications"
            description={search ? 'Nothing matches your search.' : 'Applications will appear here as students apply.'}
          />
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((a) => (
            <div key={a.id} className="glass-card p-5 flex flex-col lg:flex-row lg:items-center gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-0.5">
                  <h3 className="font-semibold text-white">{a.profiles?.full_name}</h3>
                  {a.profiles?.department && (
                    <span className="text-[10px] font-semibold rounded-full bg-white/5 border border-white/10 text-slate-400 px-2 py-0.5">
                      {a.profiles.department}
                    </span>
                  )}
                  {a.profiles?.cgpa != null && (
                    <span className="text-[10px] font-semibold rounded-full bg-white/5 border border-white/10 text-slate-400 px-2 py-0.5">
                      CGPA {a.profiles.cgpa.toFixed(2)}
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-400">
                  {a.jobs?.title} · {a.jobs?.company}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Applied {formatDate(a.applied_at)} · {a.profiles?.email}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`text-xs font-semibold px-3 py-1.5 rounded-full border capitalize ${statusColor(a.status)}`}>
                  {a.status}
                </span>
                <div className="relative">
                  <select
                    value={a.status}
                    onChange={(e) => handleStatusChange(a.id, e.target.value as ApplicationStatus)}
                    disabled={updating === a.id}
                    aria-label={`Update status for ${a.profiles?.full_name}`}
                    className="input-field !py-2 !pr-8 text-sm capitalize appearance-none cursor-pointer disabled:opacity-50"
                  >
                    {APPLICATION_STATUSES.map((s) => (
                      <option key={s} value={s} className="capitalize">{s}</option>
                    ))}
                  </select>
                  {updating === a.id && (
                    <Loader2 size={14} className="animate-spin absolute right-3 top-1/2 -translate-y-1/2 text-peacock-300 pointer-events-none" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
