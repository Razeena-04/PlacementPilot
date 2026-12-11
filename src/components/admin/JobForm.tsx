import { useEffect, useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../ui/Modal';
import TagInput from '../ui/TagInput';
import { useToast } from '../../context/ToastContext';
import { createJob, updateJob } from '../../lib/api';
import type { Job, JobInput } from '../../lib/types';
import { DEPARTMENTS } from '../../lib/types';

const SKILL_SUGGESTIONS = [
  'React', 'TypeScript', 'Python', 'Java', 'SQL', 'Node.js', 'C++',
  'Docker', 'AWS', 'Kubernetes', 'Figma', 'Machine Learning', 'Linux',
];

interface JobFormProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  editing: Job | null;
}

export default function JobForm({ open, onClose, onSaved, editing }: JobFormProps) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<JobInput>({
    title: '',
    company: '',
    description: '',
    required_skills: [],
    eligible_departments: [],
    min_cgpa: 6,
    package_lpa: 10,
    deadline: '',
    is_active: true,
  });

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        title: editing.title,
        company: editing.company,
        description: editing.description,
        required_skills: editing.required_skills,
        eligible_departments: editing.eligible_departments,
        min_cgpa: Number(editing.min_cgpa),
        package_lpa: Number(editing.package_lpa),
        deadline: editing.deadline,
        is_active: editing.is_active,
      });
    } else {
      setForm({
        title: '',
        company: '',
        description: '',
        required_skills: [],
        eligible_departments: [],
        min_cgpa: 6,
        package_lpa: 10,
        deadline: '',
        is_active: true,
      });
    }
  }, [open, editing]);

  function set<K extends keyof JobInput>(key: K, value: JobInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleDept(dept: string) {
    const has = form.eligible_departments.includes(dept);
    set(
      'eligible_departments',
      has
        ? form.eligible_departments.filter((d) => d !== dept)
        : [...form.eligible_departments, dept]
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (form.title.trim().length < 3) return void toast('Enter a job title (at least 3 characters).', 'error');
    if (form.company.trim().length < 2) return void toast('Enter the company name.', 'error');
    if (form.description.trim().length < 20) return void toast('Write a description of at least 20 characters.', 'error');
    if (form.required_skills.length === 0) return void toast('Add at least one required skill.', 'error');
    if (form.eligible_departments.length === 0) return void toast('Select at least one eligible department.', 'error');
    if (!form.deadline) return void toast('Pick an application deadline.', 'error');
    if (!(form.package_lpa > 0)) return void toast('Package (LPA) must be greater than zero.', 'error');
    if (form.min_cgpa < 0 || form.min_cgpa > 10) return void toast('Minimum CGPA must be between 0 and 10.', 'error');

    setSaving(true);
    try {
      const payload: JobInput = {
        ...form,
        title: form.title.trim(),
        company: form.company.trim(),
        description: form.description.trim(),
      };
      if (editing) {
        await updateJob(editing.id, payload);
        toast('Job opening updated.', 'success');
      } else {
        await createJob(payload);
        toast('Job opening posted.', 'success');
      }
      onSaved();
      onClose();
    } catch (err) {
      console.error(err);
      toast('Could not save the job opening. Are you signed in as an admin?', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit job opening' : 'Post new job opening'} wide>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="jobTitle" className="block text-sm font-medium text-slate-300 mb-1.5">Job title</label>
            <input id="jobTitle" className="input-field" placeholder="e.g. Backend Developer" value={form.title} onChange={(e) => set('title', e.target.value)} />
          </div>
          <div>
            <label htmlFor="jobCompany" className="block text-sm font-medium text-slate-300 mb-1.5">Company</label>
            <input id="jobCompany" className="input-field" placeholder="e.g. Quantivo Systems" value={form.company} onChange={(e) => set('company', e.target.value)} />
          </div>
          <div>
            <label htmlFor="jobLpa" className="block text-sm font-medium text-slate-300 mb-1.5">Package (LPA)</label>
            <input id="jobLpa" type="number" step="0.1" min="0" className="input-field" value={form.package_lpa} onChange={(e) => set('package_lpa', Number(e.target.value))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="jobCgpa" className="block text-sm font-medium text-slate-300 mb-1.5">Min CGPA</label>
              <input id="jobCgpa" type="number" step="0.1" min="0" max="10" className="input-field" value={form.min_cgpa} onChange={(e) => set('min_cgpa', Number(e.target.value))} />
            </div>
            <div>
              <label htmlFor="jobDeadline" className="block text-sm font-medium text-slate-300 mb-1.5">Deadline</label>
              <input id="jobDeadline" type="date" className="input-field [color-scheme:dark]" value={form.deadline} onChange={(e) => set('deadline', e.target.value)} />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="jobDesc" className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
          <textarea
            id="jobDesc"
            rows={4}
            className="input-field resize-none"
            placeholder="What the role involves, the team, and what a strong candidate looks like…"
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Required skills</label>
          <TagInput value={form.required_skills} onChange={(tags: string[]) => set('required_skills', tags)} placeholder="Add a skill…" suggestions={SKILL_SUGGESTIONS} />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Eligible departments</label>
          <div className="flex flex-wrap gap-2">
            {DEPARTMENTS.map((d) => {
              const active = form.eligible_departments.includes(d);
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDept(d)}
                  className={`rounded-xl px-3.5 py-1.5 text-sm font-medium border transition ${
                    active
                      ? 'bg-peacock-500/15 text-peacock-300 border-peacock-400/40'
                      : 'bg-white/[0.03] text-slate-400 border-white/10 hover:text-white hover:bg-white/[0.07]'
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-center gap-3 cursor-pointer w-fit">
          <input
            type="checkbox"
            checked={form.is_active ?? true}
            onChange={(e) => set('is_active', e.target.checked)}
            className="w-4 h-4 rounded accent-cyan-500"
          />
          <span className="text-sm text-slate-300">Active (visible to students)</span>
        </label>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary flex-1">
            {saving ? <Loader2 size={16} className="animate-spin" /> : null}
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Post opening'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
