import { useId } from 'react';
import { useTranslation } from 'react-i18next';

interface DurationFieldProps {
  label: string;
  value: number;
  onChange: (minutes: number) => void;
  error?: string;
}

const clean = (raw: string) => {
  const n = parseInt(raw.replace(/\D/g, ''), 10);
  return Number.isNaN(n) ? 0 : n;
};

/** Hours + minutes inputs backed by one "total minutes" value. */
export function DurationField({ label, value, onChange, error }: DurationFieldProps) {
  const { t } = useTranslation();
  const id = useId();
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  const box =
    'w-full rounded-r12 bg-warm px-4 py-3 text-base text-ink outline-none focus:ring-2 focus:ring-accent ' +
    (error ? 'border-2 border-danger' : '');

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-[13px] font-bold leading-[1.4] text-ink">{label}</legend>
      <div className="flex gap-2">
        <label className="flex flex-1 items-center gap-2 text-[13px] text-ink-muted" htmlFor={`${id}-h`}>
          <input
            id={`${id}-h`}
            inputMode="numeric"
            className={box}
            value={hours}
            onChange={(e) => onChange(clean(e.target.value) * 60 + minutes)}
          />
          {t('time.hoursUnit')}
        </label>
        <label className="flex flex-1 items-center gap-2 text-[13px] text-ink-muted" htmlFor={`${id}-m`}>
          <input
            id={`${id}-m`}
            inputMode="numeric"
            className={box}
            value={minutes}
            onChange={(e) => onChange(hours * 60 + Math.min(clean(e.target.value), 59))}
          />
          {t('time.minutesUnit')}
        </label>
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
