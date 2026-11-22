import { Check, Minus, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAddRecipeToListMutation, useRemoveRecipeFromListMutation } from '@/entities/shopping';

interface ShoppingToggleProps {
  recipeId: string;
  inList: boolean;
}

/** Round add/remove button shown over a recipe photo. */
export function ShoppingToggle({ recipeId, inList }: ShoppingToggleProps) {
  const { t } = useTranslation();
  const [add, { isLoading: adding }] = useAddRecipeToListMutation();
  const [remove, { isLoading: removing }] = useRemoveRecipeFromListMutation();
  const busy = adding || removing;

  return (
    <button
      type="button"
      disabled={busy}
      aria-pressed={inList}
      aria-label={inList ? t('shopping.removeFromList') : t('shopping.addToList')}
      title={inList ? t('shopping.removeFromList') : t('shopping.addToList')}
      onClick={() => void (inList ? remove(recipeId) : add({ recipeId }))}
      className={[
        'flex size-9 items-center justify-center rounded-full shadow-card transition-colors disabled:opacity-55',
        inList ? 'bg-accent text-ink-onAccent hover:bg-accent-pressed' : 'bg-canvas text-ink hover:bg-accent-tint',
      ].join(' ')}
    >
      {inList ? <Minus size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
    </button>
  );
}

export function InListBadge() {
  const { t } = useTranslation();
  return (
    <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-accent px-3 text-[13px] font-bold text-ink-onAccent">
      <Check size={14} aria-hidden />
      {t('shopping.inList')}
    </span>
  );
}

/** Text button used on the recipe page. */
export function ShoppingToggleButton({ recipeId, inList }: ShoppingToggleProps) {
  const { t } = useTranslation();
  const [add, { isLoading: adding }] = useAddRecipeToListMutation();
  const [remove, { isLoading: removing }] = useRemoveRecipeFromListMutation();
  return (
    <button
      type="button"
      disabled={adding || removing}
      onClick={() => void (inList ? remove(recipeId) : add({ recipeId }))}
      className={[
        'inline-flex h-12 items-center justify-center gap-2 rounded-r12 px-5 text-base font-bold transition-colors disabled:opacity-55',
        inList ? 'bg-accent-tint text-ink hover:bg-warm' : 'bg-accent text-ink-onAccent hover:bg-accent-pressed',
      ].join(' ')}
    >
      {inList ? <Check size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
      {inList ? t('shopping.inList') : t('shopping.addToList')}
    </button>
  );
}
