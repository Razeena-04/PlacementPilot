import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Save, GraduationCap } from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader';
import TagInput from '../../components/ui/TagInput';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { updateProfile } from '../../lib/api';
import { DEPARTMENTS } from '../../lib/types';
import { initials } from '../../lib/utils';

const SKILL_SUGGESTIONS = [
  'React', 'TypeScript', 'Python', 'Java', 'SQL', 'Node.js', 'C++',
  'Docker', 'AWS', 'Figma', 'Machine Learning', 'Data Analysis',
];

export default function Profile() {
  const { profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [fullName, setFullName] = useState('');
  const [registerNumber, setRegisterNumber] = useState('');
  const [department, setDepartment] = useState('');
  const [cgpa, setCgpa] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.full_name);
    setRegisterNumber(profile.register_number ?? '');
    setDepartment(profile.department ?? '');
    setCgpa(profile.cgpa != null ? String(profile.cgpa) : '');
    setGraduationYear(profile.graduation_year?.toString() ?? '');
    setSkills(profile.skills);
  }, [profile]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (fullName.trim().length < 2) {
      toast('Please enter your full name.', 'error');
      return;
    }
    const cgpaNum = cgpa ? Number(cgpa) : null;
    if (cgpaNum != null && (Number.isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10)) {
      toast('CGPA must be a number between 0 and 10.', 'error');
      return;
    }
    const yearNum = graduationYear ? Number(graduationYear) : null;
    if (yearNum != null && (Number.isNaN(yearNum) || yearNum < 2000 || yearNum > 2100)) {
      toast('Graduation year looks invalid.', 'error');
      return;
    }

    setSaving(true);
    try {
      await updateProfile(profile!.id, {
        full_name: fullName.trim(),
        register_number: registerNumber.trim() || null,
        department: department || null,
        cgpa: cgpaNum,
        graduation_year: yearNum,
        skills,
      });
      await refreshProfile();
      toast('Profile saved.', 'success');
    } catch (err) {
      console.error(err);
      toast('Could not save your profile. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  }

  if (!profile) return null;

  return (
    <div>
      <PageHeader title="My Profile" subtitle="Keep this accurate — recruiters use it for eligibility." />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Summary card */}
        <div className="glass-card p-6 h-fit">
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-peacock-400 to-cyan-600 flex items-center justify-center font-display text-2xl font-bold text-navy-950 mb-4 shadow-glow-cyan">
              {initials(profile.full_name)}
            </div>
            <h2 className="font-semibold text-lg">{profile.full_name}</h2>
            <p className="text-sm text-slate-400">{profile.email}</p>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-peacock-400/30 bg-peacock-500/10 px-3 py-1 text-xs font-semibold text-peacock-300 capitalize">
              <GraduationCap size={13} />
              {profile.role}
            </span>
          </div>
          <dl className="mt-6 space-y-3 text-sm">
            {[
              ['Department', profile.department ?? 'Not set'],
              ['CGPA', profile.cgpa != null ? profile.cgpa.toFixed(2) : 'Not set'],
              ['Graduation', profile.graduation_year ?? 'Not set'],
              ['Register no.', profile.register_number ?? 'Not set'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-slate-500">{k}</dt>
                <dd className="font-medium text-slate-200 text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Edit form */}
        <form onSubmit={handleSubmit} className="glass-card p-6 lg:col-span-2 space-y-5">
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-slate-300 mb-1.5">Full name</label>
              <input id="fullName" className="input-field" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div>
              <label htmlFor="regNo" className="block text-sm font-medium text-slate-300 mb-1.5">Register number</label>
              <input id="regNo" className="input-field" placeholder="e.g. CS2021-0447" value={registerNumber} onChange={(e) => setRegisterNumber(e.target.value)} />
            </div>
            <div>
              <label htmlFor="dept" className="block text-sm font-medium text-slate-300 mb-1.5">Department</label>
              <select id="dept" className="input-field" value={department} onChange={(e) => setDepartment(e.target.value)}>
                <option value="">Select department</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="cgpa" className="block text-sm font-medium text-slate-300 mb-1.5">CGPA</label>
                <input id="cgpa" type="number" step="0.01" min="0" max="10" className="input-field" placeholder="0.00 – 10.00" value={cgpa} onChange={(e) => setCgpa(e.target.value)} />
              </div>
              <div>
                <label htmlFor="gradYear" className="block text-sm font-medium text-slate-300 mb-1.5">Grad year</label>
                <input id="gradYear" type="number" min="2000" max="2100" className="input-field" placeholder="2026" value={graduationYear} onChange={(e) => setGraduationYear(e.target.value)} />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Skills <span className="text-slate-500 font-normal">(press Enter or comma to add)</span>
            </label>
            <TagInput value={skills} onChange={setSkills} placeholder="Add a skill…" suggestions={SKILL_SUGGESTIONS} />
          </div>

          <div className="pt-2">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {saving ? 'Saving…' : 'Save profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
