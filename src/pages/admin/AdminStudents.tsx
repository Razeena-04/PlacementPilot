import { useEffect, useMemo, useState } from 'react';
import { Users, Search, GraduationCap } from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader';
import { EmptyState } from '../../components/ui/Loading';
import Modal from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import { listApplications, listStudents, type ApplicationWithJoins } from '../../lib/api';
import type { Profile } from '../../lib/types';
import { formatDate, initials, statusColor } from '../../lib/utils';

export default function AdminStudents() {
  const { toast } = useToast();
  const [students, setStudents] = useState<Profile[]>([]);
  const [apps, setApps] = useState<ApplicationWithJoins[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Profile | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [s, a] = await Promise.all([listStudents(), listApplications()]);
        setStudents(s);
        setApps(a);
      } catch (err) {
        console.error(err);
        toast('Could not load student records.', 'error');
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.full_name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.department ?? '').toLowerCase().includes(q)
    );
  }, [students, search]);

  const studentApps = useMemo(
    () => (selected ? apps.filter((a) => a.student_id === selected.id) : []),
    [apps, selected]
  );

  if (loading) {
    return (
      <div>
        <PageHeader title="Students" />
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Students"
        subtitle={`${students.length} registered student${students.length !== 1 ? 's' : ''}`}
      />

      <div className="relative mb-6">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="search"
          className="input-field !pl-10"
          placeholder="Search by name, email or department…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card">
          <EmptyState
            icon={Users}
            title="No students found"
            description={search ? 'Nothing matches your search.' : 'Students appear here once they register.'}
          />
        </div>
      ) : (
        <div className="glass-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-left text-xs uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4 font-semibold">Student</th>
                <th className="px-5 py-4 font-semibold">Department</th>
                <th className="px-5 py-4 font-semibold">CGPA</th>
                <th className="px-5 py-4 font-semibold hidden md:table-cell">Grad year</th>
                <th className="px-5 py-4 font-semibold">Applications</th>
                <th className="px-5 py-4 font-semibold hidden sm:table-cell">Joined</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const count = apps.filter((a) => a.student_id === s.id).length;
                return (
                  <tr
                    key={s.id}
                    onClick={() => setSelected(s)}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.03] cursor-pointer transition"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-peacock-400 to-cyan-600 flex items-center justify-center text-[10px] font-bold text-navy-950 shrink-0">
                          {initials(s.full_name)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-white truncate">{s.full_name}</p>
                          <p className="text-xs text-slate-500 truncate">{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-300">{s.department ?? '—'}</td>
                    <td className="px-5 py-3.5 text-slate-300">{s.cgpa != null ? s.cgpa.toFixed(2) : '—'}</td>
                    <td className="px-5 py-3.5 text-slate-300 hidden md:table-cell">{s.graduation_year ?? '—'}</td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-lg bg-peacock-500/15 border border-peacock-400/25 px-2.5 py-1 text-xs font-semibold text-peacock-300">
                        {count}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 hidden sm:table-cell">{formatDate(s.created_at)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Student detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Student record" wide>
        {selected && (
          <div>
            <div className="flex items-center gap-4 mb-5">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-peacock-400 to-cyan-600 flex items-center justify-center font-display font-bold text-navy-950">
                {initials(selected.full_name)}
              </div>
              <div>
                <h4 className="font-semibold text-white text-lg">{selected.full_name}</h4>
                <p className="text-sm text-slate-400">{selected.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5">
              {[
                ['Register no.', selected.register_number ?? '—'],
                ['Department', selected.department ?? '—'],
                ['CGPA', selected.cgpa != null ? selected.cgpa.toFixed(2) : '—'],
                ['Graduation year', selected.graduation_year ?? '—'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-white/[0.03] border border-white/5 px-4 py-3">
                  <p className="text-xs text-slate-500 mb-0.5">{k}</p>
                  <p className="font-semibold text-slate-200">{v}</p>
                </div>
              ))}
            </div>

            {selected.skills.length > 0 && (
              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                  <GraduationCap size={13} />
                  Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selected.skills.map((s) => (
                    <span key={s} className="rounded-lg bg-peacock-500/15 border border-peacock-400/25 px-2.5 py-1 text-xs text-peacock-300">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Applications ({studentApps.length})
            </p>
            {studentApps.length === 0 ? (
              <p className="text-sm text-slate-500">This student has not applied to any openings yet.</p>
            ) : (
              <ul className="space-y-2">
                {studentApps.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.03] border border-white/5 px-4 py-2.5">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{a.jobs?.title}</p>
                      <p className="text-xs text-slate-500">{a.jobs?.company}</p>
                    </div>
                    <span className={`shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full border capitalize ${statusColor(a.status)}`}>
                      {a.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
