import type { ReactNode } from 'react';

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface SegmentedProps<T extends string> {
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
  label: string;
  disabled?: boolean;
}

/** Segmented control (language, theme): equal-width options in a warm tray. */
export function Segmented<T extends string>({ value, options, onChange, label, disabled }: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1 rounded-r12 bg-warm p-1">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => !active && onChange(option.value)}
            className={[
              'flex h-10 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-[9px] text-[13px] text-ink transition-colors disabled:opacity-55',
              active ? 'bg-accent-tint font-extrabold' : 'font-medium hover:text-ink',
            ].join(' ')}
          >
            {option.icon}
            <span className="truncate">{option.label}</span>
            {active && !option.icon && <CheckMark />}
          </button>
        );
      })}
    </div>
  );
}

function CheckMark() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
