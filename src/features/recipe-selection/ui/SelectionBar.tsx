import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const bar = 'inline-flex h-10 items-center justify-center rounded-r12 px-4 text-[14px] font-bold transition-colors';

interface SelectionBarProps {
  scope: 'mine' | 'received';
  count: number;
  allSelected: boolean;
  onToggleAll: () => void;
  onCancel: () => void;
  onDelete: () => void;
}

/** Action bar shown while selecting: how many are chosen, select all, cancel and delete. */
export function SelectionBar({ scope, count, allSelected, onToggleAll, onCancel, onDelete }: SelectionBarProps) {
  const { t } = useTranslation();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-20 flex justify-center px-4 lg:bottom-8 lg:pl-[216px]">
      <div
        role="toolbar"
        aria-label={t('recipes.bulk.toolbar')}
        className="pointer-events-auto flex w-full max-w-[760px] flex-wrap items-center gap-3 rounded-r20 bg-elevated p-3 pl-5 shadow-dock"
      >
        <p className="min-w-0 flex-1 text-base font-bold text-ink" aria-live="polite">
          {t('recipes.bulk.selectedCount', { count })}
        </p>
        <button type="button" className={`${bar} bg-warm text-ink hover:bg-accent-tint`} onClick={onToggleAll}>
          {allSelected ? t('recipes.bulk.clearAll') : t('recipes.bulk.selectAll')}
        </button>
        <button type="button" className={`${bar} bg-warm text-ink hover:bg-accent-tint`} onClick={onCancel}>
          {t('common.cancel')}
        </button>
        <button
          type="button"
          disabled={count === 0}
          className={`${bar} gap-2 bg-accent text-ink-onAccent hover:bg-accent-pressed disabled:cursor-not-allowed disabled:opacity-55`}
          onClick={onDelete}
        >
          <Trash2 size={16} aria-hidden />
          {scope === 'mine' ? t('recipes.bulk.deleteMine') : t('recipes.bulk.removeReceived')}
        </button>
      </div>
    </div>
  );
}
