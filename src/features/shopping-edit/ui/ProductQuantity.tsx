import { Pencil, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useUpdateProductMutation } from '@/entities/shopping';
import type { ShoppingProduct } from '@/entities/shopping';
import { formatNumber } from '@/shared/lib/format';
import { InlineNumberEditor } from './InlineNumberEditor';

/** Quantity of an aggregated product with the pencil from the design (manual override). */
export function ProductQuantity({ product }: { product: ShoppingProduct }) {
  const { t, i18n } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [update] = useUpdateProductMutation();
  const unit = t(`units.${product.unit}`);

  if (editing) {
    return (
      <InlineNumberEditor
        initial={product.quantity}
        suffix={unit}
        label={t('shopping.editQuantity')}
        onCancel={() => setEditing(false)}
        onSave={(value) => {
          void update({ name: product.name, unit: product.unit, quantityOverride: value });
          setEditing(false);
        }}
      />
    );
  }

  return (
    <div className="flex items-center gap-1">
      <span className="text-base font-bold text-ink">
        {formatNumber(product.quantity, i18n.language)} {unit}
      </span>
      {product.edited && (
        <button
          type="button"
          onClick={() => void update({ name: product.name, unit: product.unit, quantityOverride: null })}
          title={t('shopping.resetQuantity')}
          aria-label={t('shopping.resetQuantity')}
          className="rounded-r8 p-1.5 text-ink-muted hover:bg-warm hover:text-ink"
        >
          <RotateCcw size={16} aria-hidden />
        </button>
      )}
      <button
        type="button"
        onClick={() => setEditing(true)}
        title={t('shopping.editQuantity')}
        aria-label={t('shopping.editQuantity')}
        className="rounded-r8 p-1.5 text-ink-muted hover:bg-warm hover:text-ink"
      >
        <Pencil size={16} aria-hidden />
      </button>
    </div>
  );
}
