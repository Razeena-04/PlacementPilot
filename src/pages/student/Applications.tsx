import { useEffect, useMemo, useState } from 'react';
import { FileText, Trash2, Loader2 } from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader';
import { EmptyState } from '../../components/ui/Loading';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { deleteApplication, listApplications, type ApplicationWithJoins } from '../../lib/api';
import type { ApplicationStatus } from '../../lib/types';
import { APPLICATION_STATUSES } from '../../lib/types';
import { formatDate, statusColor } from '../../lib/utils';

const TABS: (ApplicationStatus | 'all')[] = ['all', ...APPLICATION_STATUSES];

export default function Applications() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [applications, setApplications] = useState<ApplicationWithJoins[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<ApplicationStatus | 'all'>('all');
  const [withdrawing, setWithdrawing] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      if (!profile) return;
      try {
        setApplications(await listApplications(profile.id));
      } catch (err) {
        console.error(err);
        toast('Could not load your applications.', 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, [profile, toast]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: applications.length };
    for (const s of APPLICATION_STATUSES) {
      c[s] = applications.filter((a) => a.status === s).length;
    }
    return c;
  }, [applications]);

  const visible = tab === 'all' ? applications : applications.filter((a) => a.status === tab);

  async function handleWithdraw(id: string) {
    setWithdrawing(id);
    try {
      await deleteApplication(id);
      setApplications((apps) => apps.filter((a) => a.id !== id));
      toast('Application withdrawn.', 'info');
    } catch (err) {
      console.error(err);
      toast('Could not withdraw the application.', 'error');
    } finally {
      setWithdrawing(null);
    }
  }

  if (loading) {
    return (
      <div>
        <PageHeader title="My Applications" />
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
        title="My Applications"
        subtitle="Track every application from submitted to offer."
      />

      {/* Status tabs */}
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
            icon={FileText}
            title={tab === 'all' ? 'No applications yet' : `No ${tab} applications`}
            description={
              tab === 'all'
                ? 'Head to the job board and submit your first application.'
                : 'Applications with this status will appear here.'
            }
          />
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((a) => (
            <div
              key={a.id}
              className="glass-card p-5 flex flex-col sm:flex-row sm:items-center gap-4 transition hover:border-white/20"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-peacock-500/30 to-cyan-500/20 border border-white/10 flex items-center justify-center font-display font-bold text-peacock-300 shrink-0">
                {a.jobs?.company.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-white">{a.jobs?.title}</h3>
                <p className="text-sm text-slate-400">
                  {a.jobs?.company} · {a.jobs?.package_lpa} LPA
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Applied {formatDate(a.applied_at)} · Last updated {formatDate(a.updated_at)}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`text-xs font-semibold px-3 py-1.5 rounded-full border capitalize ${statusColor(a.status)}`}>
                  {a.status}
                </span>
                {a.status === 'applied' && (
                  <button
                    onClick={() => handleWithdraw(a.id)}
                    disabled={withdrawing === a.id}
                    className="rounded-lg p-2 text-slate-500 hover:text-rose-300 hover:bg-rose-500/10 transition disabled:opacity-50"
                    title="Withdraw application"
                    aria-label={`Withdraw application to ${a.jobs?.title}`}
                  >
                    {withdrawing === a.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
