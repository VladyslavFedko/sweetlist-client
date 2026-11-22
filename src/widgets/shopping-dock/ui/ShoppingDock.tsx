import { ShoppingBasket } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useGetShoppingListQuery } from '@/entities/shopping';

/** Floating summary of the shopping list ("У списку: 3 рецепти · 14 продуктів"). */
export function ShoppingDock() {
  const { t } = useTranslation();
  const { data } = useGetShoppingListQuery();
  if (!data || data.summary.recipes === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-20 flex justify-center px-4 lg:bottom-8 lg:pl-[216px]">
      <div className="pointer-events-auto flex w-full max-w-[640px] items-center justify-between gap-4 rounded-r20 bg-card p-3 pl-5 shadow-dock">
        <p className="flex min-w-0 items-center gap-3 text-[13px] text-ink sm:text-base">
          <ShoppingBasket size={20} className="shrink-0 text-accent" aria-hidden />
          <span className="truncate">
            <span className="font-bold">{t('shopping.dockLabel')}</span>{' '}
            {t('shopping.counts.recipes', { count: data.summary.recipes })} · {t('shopping.counts.products', { count: data.summary.uniqueProducts })}
          </span>
        </p>
        <Link
          to="/shopping"
          className="inline-flex h-10 shrink-0 items-center rounded-r12 bg-accent px-4 text-[13px] font-bold text-ink-onAccent hover:bg-accent-pressed sm:text-base"
        >
          {t('shopping.openList')}
        </Link>
      </div>
    </div>
  );
}
