interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  /**
   * The switch is locked and this text says why: shown as a tooltip and exposed to assistive technology.
   * Unlike `disabled`, the control stays focusable so the reason can be reached from the keyboard.
   */
  disabledReason?: string;
  /** `md` 44×26 (settings), `lg` 48×28 (recipe availability). */
  size?: 'md' | 'lg';
}

/** Toggle from the design: orange track, dark knob. */
export function Switch({ checked, onChange, label, disabled, disabledReason, size = 'md' }: SwitchProps) {
  const lg = size === 'lg';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      aria-disabled={disabledReason ? true : undefined}
      title={disabledReason}
      onClick={() => {
        if (!disabledReason) onChange(!checked);
      }}
      className={[
        'relative shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-55',
        disabledReason ? 'cursor-not-allowed opacity-55' : '',
        lg ? 'h-7 w-12' : 'h-[26px] w-11',
        checked ? 'bg-accent' : 'bg-line',
      ].join(' ')}
    >
      <span
        className={[
          'absolute rounded-full bg-[#1f1f1f] transition-[left]',
          lg ? 'top-[3px] size-[22px]' : 'top-[3px] size-5',
          lg ? (checked ? 'left-[23px]' : 'left-[3px]') : checked ? 'left-[21px]' : 'left-[3px]',
        ].join(' ')}
      />
    </button>
  );
}
