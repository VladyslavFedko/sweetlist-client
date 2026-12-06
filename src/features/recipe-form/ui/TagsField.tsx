import { useEffect, useId, useRef, useState } from 'react';
import { parseTags } from '../lib/duration';

interface TagsFieldProps {
  label: string;
  hint?: string;
  placeholder?: string;
  value: string[];
  onChange: (tags: string[]) => void;
  error?: string;
  /** `warm` on the white form cards, `card` inside the availability card. */
  tone?: 'warm' | 'card';
}

/** Tags as plain comma-separated text ("Торти, Класика"). */
export function TagsField({ label, hint, placeholder, value, onChange, error, tone = 'warm' }: TagsFieldProps) {
  const id = useId();
  const [text, setText] = useState(value.join(', '));
  const focused = useRef(false);

  useEffect(() => {
    if (!focused.current) setText(value.join(', '));
  }, [value]);

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[13px] font-bold leading-[1.4] text-ink">
        {label}
      </label>
      <input
        id={id}
        value={text}
        placeholder={placeholder}
        autoComplete="off"
        onFocus={() => {
          focused.current = true;
        }}
        onChange={(e) => {
          setText(e.target.value);
          onChange(parseTags(e.target.value));
        }}
        onBlur={() => {
          focused.current = false;
          setText(parseTags(text).join(', '));
        }}
        aria-invalid={!!error}
        className={[
          'w-full rounded-r12 px-4 py-4 text-base text-ink outline-none placeholder:text-ink-muted focus:ring-2 focus:ring-accent',
          tone === 'warm' ? 'bg-warm' : 'border border-line bg-card',
          error ? 'border-2 border-danger' : '',
        ].join(' ')}
      />
      {hint && <p className="text-[13px] text-ink-muted">{hint}</p>}
      {error && (
        <p role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
