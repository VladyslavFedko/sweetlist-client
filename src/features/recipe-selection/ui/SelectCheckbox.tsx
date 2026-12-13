import { Check } from 'lucide-react';

interface SelectCheckboxProps {
  checked: boolean;
  onChange: () => void;
  label: string;
}

/** Round-cornered checkbox shown over a recipe photo while selecting. */
export function SelectCheckbox({ checked, onChange, label }: SelectCheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={[
        'flex size-8 items-center justify-center rounded-r8 border-2 shadow-card transition-colors',
        checked ? 'border-accent bg-accent text-ink-onAccent' : 'border-line bg-canvas hover:border-accent',
      ].join(' ')}
    >
      {checked && <Check size={18} strokeWidth={3} aria-hidden />}
    </button>
  );
}
