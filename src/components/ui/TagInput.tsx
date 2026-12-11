import { X } from 'lucide-react';
import { useState } from 'react';

interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  suggestions?: string[];
}

export default function TagInput({ value, onChange, placeholder, suggestions = [] }: TagInputProps) {
  const [input, setInput] = useState('');

  const addTag = (raw: string) => {
    const tag = raw.trim();
    if (tag && !value.includes(tag)) onChange([...value, tag]);
    setInput('');
  };

  return (
    <div>
      <div className="input-field flex flex-wrap items-center gap-2 min-h-[42px] cursor-text">
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-lg bg-peacock-500/20 border border-peacock-400/30 px-2 py-0.5 text-xs font-medium text-peacock-300"
          >
            {tag}
            <button
              type="button"
              onClick={() => onChange(value.filter((t) => t !== tag))}
              aria-label={`Remove ${tag}`}
              className="hover:text-white"
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              addTag(input);
            } else if (e.key === 'Backspace' && !input && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={() => addTag(input)}
          placeholder={value.length ? '' : placeholder}
          className="flex-1 bg-transparent outline-none text-sm min-w-[120px] placeholder:text-slate-500"
        />
      </div>
      {suggestions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {suggestions
            .filter((s) => !value.includes(s))
            .slice(0, 8)
            .map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => addTag(s)}
                className="rounded-lg border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-slate-400 hover:text-white hover:border-peacock-400/50 transition"
              >
                + {s}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
