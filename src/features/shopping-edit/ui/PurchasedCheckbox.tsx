import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useUpdateProductMutation } from '@/entities/shopping';
import type { IngredientUnit } from '@/entities/recipe';

interface PurchasedCheckboxProps {
  name: string;
  unit: IngredientUnit;
  purchased: boolean;
}

export function PurchasedCheckbox({ name, unit, purchased }: PurchasedCheckboxProps) {
  const { t } = useTranslation();
  const [update, { isLoading }] = useUpdateProductMutation();
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={purchased}
      aria-label={t('shopping.markBought', { name })}
      disabled={isLoading}
      onClick={() => void update({ name, unit, purchased: !purchased })}
      className={[
        'flex size-6 shrink-0 items-center justify-center rounded-r8 border-2 transition-colors',
        purchased ? 'border-accent bg-accent text-ink-onAccent' : 'border-line bg-canvas hover:border-accent',
      ].join(' ')}
    >
      {purchased && <Check size={14} strokeWidth={3} aria-hidden />}
    </button>
  );
}
