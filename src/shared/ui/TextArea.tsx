import { useId } from 'react';
import type { TextareaHTMLAttributes } from 'react';

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export function TextArea({ label, error, className = '', ...rest }: TextAreaProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[13px] font-bold leading-[1.4] text-ink">
        {label}
      </label>
      <textarea
        {...rest}
        id={id}
        aria-invalid={!!error}
        className={[
          'min-h-24 w-full resize-y rounded-r12 bg-warm px-4 py-3 text-base text-ink outline-none placeholder:text-ink-muted focus:ring-2 focus:ring-accent',
          error ? 'border-2 border-danger' : '',
          className,
        ].join(' ')}
      />
      {error && (
        <p role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
