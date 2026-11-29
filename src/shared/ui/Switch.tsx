interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
}

/** 44×26 toggle from the design: orange track, dark knob. */
export function Switch({ checked, onChange, label, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={[
        'relative h-[26px] w-11 shrink-0 rounded-full transition-colors disabled:opacity-55',
        checked ? 'bg-accent' : 'bg-line',
      ].join(' ')}
    >
      <span
        className={[
          'absolute top-[3px] size-5 rounded-full bg-[#1f1f1f] transition-[left]',
          checked ? 'left-[21px]' : 'left-[3px]',
        ].join(' ')}
      />
    </button>
  );
}
