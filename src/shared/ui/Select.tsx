import { useId } from 'react';
import type { SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hideLabel?: boolean;
  error?: string;
}

export function Select({ label, hideLabel, error, className = '', children, ...rest }: SelectProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label htmlFor={id} className={hideLabel ? 'sr-only' : 'text-[13px] font-bold leading-[1.4] text-ink'}>
          {label}
        </label>
      )}
      <div className="relative">
        <select
          {...rest}
          id={id}
          aria-invalid={!!error}
          className={[
            'w-full cursor-pointer appearance-none rounded-r12 bg-warm py-3 pl-4 pr-10 text-base text-ink outline-none focus:ring-2 focus:ring-accent',
            error ? 'border-2 border-danger' : '',
            className,
          ].join(' ')}
        >
          {children}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden />
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
