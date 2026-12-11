import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2, Search, Briefcase } from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader';
import JobForm from '../../components/admin/JobForm';
import { EmptyState } from '../../components/ui/Loading';
import { useToast } from '../../context/ToastContext';
import { deleteJob, listJobs } from '../../lib/api';
import type { Job } from '../../lib/types';
import { formatDate } from '../../lib/utils';

export default function AdminJobs() {
  const { toast } = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Job | null>(null);
  const [deleting, setDeleting] = useState<Job | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function load() {
    try {
      setJobs(await listJobs());
    } catch (err) {
      console.error(err);
      toast('Could not load job openings.', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    (async () => { await load(); })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = jobs.filter((j) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q);
  });

  async function handleDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteJob(deleting.id);
      toast(`Removed "${deleting.title}" at ${deleting.company}.`, 'success');
      setDeleting(null);
      await load();
    } catch (err) {
      console.error(err);
      toast('Could not delete the job opening.', 'error');
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Manage Jobs"
        subtitle={`${jobs.length} opening${jobs.length !== 1 ? 's' : ''} posted`}
        action={
          <button onClick={() => { setEditing(null); setFormOpen(true); }} className="btn-primary">
            <Plus size={16} />
            New opening
          </button>
        }
      />

      <div className="relative mb-6">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="search"
          className="input-field !pl-10"
          placeholder="Search openings…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card">
          <EmptyState
            icon={Briefcase}
            title="No openings"
            description={search ? 'No openings match your search.' : 'Post your first job opening to get started.'}
          />
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((job) => (
            <div key={job.id} className="glass-card p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-peacock-500/30 to-cyan-500/20 border border-white/10 flex items-center justify-center font-display font-bold text-peacock-300 shrink-0">
                {job.company.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-white">{job.title}</h3>
                  {!job.is_active && (
                    <span className="text-[10px] font-semibold uppercase tracking-wide rounded-full bg-slate-500/15 border border-slate-500/30 text-slate-400 px-2 py-0.5">
                      Inactive
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-400">{job.company}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {job.package_lpa} LPA · CGPA {job.min_cgpa.toFixed(1)}+ · closes {formatDate(job.deadline)}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => { setEditing(job); setFormOpen(true); }}
                  className="btn-secondary !px-3.5 !py-2"
                  aria-label={`Edit ${job.title}`}
                >
                  <Pencil size={15} />
                  Edit
                </button>
                <button
                  onClick={() => setDeleting(job)}
                  className="btn-danger !px-3.5 !py-2"
                  aria-label={`Delete ${job.title}`}
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <JobForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={load}
        editing={editing}
      />

      {/* Delete confirmation */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy-950/80 backdrop-blur-sm" onClick={() => !deleteBusy && setDeleting(null)} />
          <div role="dialog" aria-modal="true" className="glass-card relative w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-2">Delete this opening?</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-6">
              "{deleting.title}" at {deleting.company} and all {deleting.title ? '' : ''}associated
              student applications will be permanently removed. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleting(null)} disabled={deleteBusy} className="btn-secondary flex-1">
                Cancel
              </button>
              <button onClick={handleDelete} disabled={deleteBusy} className="btn-danger flex-1">
                {deleteBusy ? <Loader2 size={16} className="animate-spin" /> : null}
                {deleteBusy ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
