import { useTranslation } from 'react-i18next';

/** Read-only row of five stars; `value` is rounded to the nearest whole star. */
export function StarBar({ value, className = '' }: { value: number; className?: string }) {
  const filled = Math.round(value);
  return (
    <span className={`inline-flex gap-0.5 text-[16px] leading-none ${className}`} aria-hidden>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= filled ? 'text-accent-pressed' : 'text-line'}>
          ★
        </span>
      ))}
    </span>
  );
}

interface StarPickerProps {
  value: number;
  onChange: (value: number) => void;
  /** i18n key with an `{{n}}` placeholder, e.g. "Оцінка {{n}} з 5". */
  labelKey: string;
}

/** Five tappable stars (44×48 targets) for choosing a 1–5 rating. */
export function StarPicker({ value, onChange, labelKey }: StarPickerProps) {
  const { t } = useTranslation();
  return (
    <div role="radiogroup" aria-label={t(labelKey, { n: value || 0 })} className="flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={t(labelKey, { n })}
          onClick={() => onChange(n)}
          className={[
            'flex h-12 w-11 items-center justify-center rounded-r8 text-[32px] leading-none transition-colors hover:bg-warm',
            n <= value ? 'text-accent-pressed' : 'text-line',
          ].join(' ')}
        >
          ★
        </button>
      ))}
    </div>
  );
}
