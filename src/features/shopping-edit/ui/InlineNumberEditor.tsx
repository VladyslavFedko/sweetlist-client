import { Check, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { parseDecimal } from '@/shared/lib/format';

interface InlineNumberEditorProps {
  initial: number;
  suffix?: string;
  min?: number;
  integer?: boolean;
  label: string;
  onSave: (value: number) => void;
  onCancel: () => void;
}

export function InlineNumberEditor({ initial, suffix, min = 0, integer, label, onSave, onCancel }: InlineNumberEditorProps) {
  const { t } = useTranslation();
  const [raw, setRaw] = useState(String(initial));
  const parsed = parseDecimal(raw);
  const valid = parsed !== null && parsed >= min && (!integer || Number.isInteger(parsed)) && (min > 0 ? parsed > 0 : true);

  const submit = () => {
    if (valid && parsed !== null) onSave(parsed);
  };

  return (
    <div className="flex items-center gap-1">
      <input
        autoFocus
        inputMode="decimal"
        aria-label={label}
        aria-invalid={!valid}
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit();
          if (e.key === 'Escape') onCancel();
        }}
        className={[
          'h-9 w-20 rounded-r8 bg-warm px-2 text-right text-base text-ink outline-none focus:ring-2 focus:ring-accent',
          valid ? '' : 'border-2 border-danger',
        ].join(' ')}
      />
      {suffix && <span className="text-[13px] text-ink-muted">{suffix}</span>}
      <button
        type="button"
        onClick={submit}
        disabled={!valid}
        aria-label={t('common.save')}
        className="rounded-r8 p-1.5 text-ink hover:bg-accent-tint disabled:opacity-40"
      >
        <Check size={18} aria-hidden />
      </button>
      <button type="button" onClick={onCancel} aria-label={t('common.cancel')} className="rounded-r8 p-1.5 text-ink-muted hover:bg-warm">
        <X size={18} aria-hidden />
      </button>
    </div>
  );
}
