import { Loader2 } from 'lucide-react';

export default function Loading({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-slate-400">
      <Loader2 size={32} className="animate-spin text-peacock-300" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Loader2;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16 text-center px-4">
      <div className="rounded-2xl bg-white/5 border border-white/10 p-4 mb-2">
        <Icon size={28} className="text-peacock-300" />
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="text-sm text-slate-400 max-w-sm">{description}</p>
    </div>
  );
}
