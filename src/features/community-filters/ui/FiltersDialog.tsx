import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { DEFAULT_FILTERS, RATING_OPTIONS, SORT_OPTIONS } from '../model/filters';
import type { CommunityFilters } from '../model/filters';

interface FiltersDialogProps {
  open: boolean;
  onClose: () => void;
  value: CommunityFilters;
  onApply: (filters: CommunityFilters) => void;
}

/** "Фільтри": sort order and the minimum rating, applied together with "Показати рецепти". */
export function FiltersDialog({ open, onClose, value, onApply }: FiltersDialogProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<CommunityFilters>(value);

  return (
    <Modal open={open} onClose={onClose} title={t('community.filters.title')} widthClass="max-w-[416px]">
      <div className="flex flex-col gap-5">
        <h2 className="pr-10 text-2xl font-extrabold text-ink">{t('community.filters.title')}</h2>

        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1 text-[18px] font-bold text-ink">{t('community.filters.sort')}</legend>
          {SORT_OPTIONS.map((sort) => (
            <label key={sort} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-r12 px-2 hover:bg-warm">
              <input
                type="radio"
                name="community-sort"
                checked={draft.sort === sort}
                onChange={() => setDraft({ ...draft, sort })}
                className="size-4 accent-[var(--accent-primary)]"
              />
              <span className="text-base text-ink">{t(`community.filters.sortOptions.${sort}`)}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-[18px] font-bold text-ink">{t('community.filters.rating')}</legend>
          <div role="radiogroup" className="flex gap-2">
            {RATING_OPTIONS.map((min) => (
              <button
                key={min}
                type="button"
                role="radio"
                aria-checked={draft.minRating === min}
                onClick={() => setDraft({ ...draft, minRating: min })}
                className={[
                  'h-12 flex-1 rounded-r12 px-2 text-[14px] text-ink',
                  draft.minRating === min ? 'bg-accent-tint font-extrabold' : 'bg-warm font-medium hover:bg-accent-tint',
                ].join(' ')}
              >
                {min ? t('community.filters.minRating', { n: min }) : t('community.filters.any')}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <Button variant="secondary" onClick={() => setDraft(DEFAULT_FILTERS)}>{t('community.resetFilters')}</Button>
          <Button onClick={() => { onApply(draft); onClose(); }}>{t('community.filters.apply')}</Button>
        </div>
      </div>
    </Modal>
  );
}
