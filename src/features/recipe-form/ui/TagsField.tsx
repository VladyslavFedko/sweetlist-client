import { X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface TagsFieldProps {
  value: string[];
  onChange: (tags: string[]) => void;
  error?: string;
}

export function TagsField({ value, onChange, error }: TagsFieldProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState('');

  const add = () => {
    const name = draft.trim().slice(0, 30);
    if (name && !value.some((v) => v.toLowerCase() === name.toLowerCase()) && value.length < 10) {
      onChange([...value, name]);
    }
    setDraft('');
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-[13px] font-bold leading-[1.4] text-ink" htmlFor="recipe-tags">
        {t('editor.tags')}
      </label>
      <div className="flex flex-wrap items-center gap-2 rounded-r12 bg-warm p-2 focus-within:ring-2 focus-within:ring-accent">
        {value.map((tag) => (
          <span key={tag} className="inline-flex h-8 items-center gap-1 rounded-full bg-accent-tint pl-3 pr-1 text-[13px] text-ink">
            {tag}
            <button
              type="button"
              onClick={() => onChange(value.filter((v) => v !== tag))}
              aria-label={t('editor.removeTag', { name: tag })}
              className="rounded-full p-1 hover:bg-warm"
            >
              <X size={14} aria-hidden />
            </button>
          </span>
        ))}
        <input
          id="recipe-tags"
          value={draft}
          maxLength={30}
          placeholder={t('editor.tagsPlaceholder')}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={add}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              add();
            } else if (e.key === 'Backspace' && !draft && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          className="min-w-32 flex-1 bg-transparent px-2 py-1 text-base text-ink outline-none placeholder:text-ink-muted"
        />
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
