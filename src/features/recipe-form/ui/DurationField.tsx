import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDuration } from '@/entities/recipe';
import { TextField } from '@/shared/ui/TextField';
import { parseDuration } from '../lib/duration';

interface DurationFieldProps {
  label: string;
  value: number;
  onChange: (minutes: number) => void;
  error?: string;
  placeholder?: string;
}

/** One text field ("2 год 30 хв") backed by a "total minutes" value. */
export function DurationField({ label, value, onChange, error, placeholder }: DurationFieldProps) {
  const { t } = useTranslation();
  const show = (minutes: number) => (minutes ? formatDuration(minutes, t) : '');
  const [text, setText] = useState(show(value));
  const [invalid, setInvalid] = useState(false);
  const focused = useRef(false);

  // Follow outside changes (e.g. a reset) unless the user is typing.
  useEffect(() => {
    if (!focused.current) setText(show(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <TextField
      label={label}
      value={text}
      placeholder={placeholder}
      autoComplete="off"
      error={invalid ? t('validation.duration') : error}
      onFocus={() => {
        focused.current = true;
      }}
      onChange={(e) => {
        setText(e.target.value);
        const minutes = parseDuration(e.target.value);
        setInvalid(minutes === null);
        if (minutes !== null) onChange(minutes);
      }}
      onBlur={() => {
        focused.current = false;
        const minutes = parseDuration(text);
        if (minutes !== null) setText(show(minutes));
      }}
    />
  );
}
