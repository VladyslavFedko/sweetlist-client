import { ChevronDown, ShoppingBasket, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { formatAmount } from '@/entities/recipe';
import {
  useGetShoppingListQuery,
  useRemoveRecipeFromListMutation,
} from '@/entities/shopping';
import type { ShoppingCategoryGroup, ShoppingList as ShoppingListData, ShoppingRecipeEntry } from '@/entities/shopping';
import { PurchasedCheckbox, ProductQuantity, RecipeServings } from '@/features/shopping-edit';
import { ShoppingActions } from '@/features/shopping-confirm';
import { formatNumber } from '@/shared/lib/format';
import { Button } from '@/shared/ui/Button';
import { linkButton } from '@/shared/ui/linkStyles';

type View = 'recipes' | 'products';

function EmptyState() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-start gap-6 rounded-r24 bg-card p-8 shadow-card">
      <div className="flex size-14 items-center justify-center rounded-full bg-accent-tint text-accent">
        <ShoppingBasket size={28} aria-hidden />
      </div>
      <div className="flex max-w-xl flex-col gap-2">
        <h2 className="text-2xl font-extrabold text-ink">{t('shopping.emptyTitle')}</h2>
        <p className="text-base text-ink-muted">{t('shopping.emptyText')}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link to="/recipes" className={linkButton.primary}>{t('shopping.emptyCta')}</Link>
        <Link to="/" className={linkButton.secondary}>{t('comingSoon.back')}</Link>
      </div>
      <p className="rounded-r12 bg-warm px-4 py-3 text-[13px] text-ink-muted">{t('shopping.reassurance')}</p>
    </div>
  );
}

function ByRecipes({ entries }: { entries: ShoppingRecipeEntry[] }) {
  const { t, i18n } = useTranslation();
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [remove] = useRemoveRecipeFromListMutation();

  const toggle = (id: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <ul className="flex flex-col gap-4">
      {entries.map((entry) => {
        const open = !collapsed.has(entry.recipeId);
        const bought = entry.ingredients.filter((i) => i.purchased).length;
        return (
          <li key={entry.recipeId} className="rounded-r24 border border-line bg-card p-4 shadow-card">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggle(entry.recipeId)}
                aria-expanded={open}
                aria-label={entry.title}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-r12 p-1 text-left hover:bg-warm"
              >
                <ChevronDown size={20} className={`shrink-0 text-ink-muted transition-transform ${open ? '' : '-rotate-90'}`} aria-hidden />
                <span className="min-w-0">
                  <span className="block truncate text-lg font-bold text-ink">{entry.title}</span>
                  <span className="block text-[13px] text-ink-muted">
                    {t('shopping.boughtOf', { done: bought, total: entry.ingredients.length })}
                  </span>
                </span>
              </button>
              <RecipeServings entry={entry} />
              <button
                type="button"
                onClick={() => void remove(entry.recipeId)}
                title={t('shopping.removeFromList')}
                aria-label={t('shopping.removeFromList')}
                className="rounded-r8 p-2 text-ink-muted hover:bg-warm hover:text-ink"
              >
                <Trash2 size={18} aria-hidden />
              </button>
            </div>

            {open && (
              <ul className="mt-3 flex flex-col divide-y divide-line">
                {entry.ingredients.map((ing) => (
                  <li key={ing.productKey} className="flex items-center gap-3 py-3">
                    <PurchasedCheckbox name={ing.name} unit={ing.unit} purchased={ing.purchased} />
                    <span className={`min-w-0 flex-1 truncate text-base ${ing.purchased ? 'text-ink-muted line-through' : 'text-ink'}`}>
                      {ing.name}
                    </span>
                    <span className="text-base font-bold text-ink">
                      {formatAmount(ing.quantity, ing.unit, t, i18n.language)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function ByProducts({ groups }: { groups: ShoppingCategoryGroup[] }) {
  const { t, i18n } = useTranslation();
  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <section key={group.category} aria-labelledby={`cat-${group.category}`} className="rounded-r24 border border-line bg-card p-4 shadow-card">
          <h3 id={`cat-${group.category}`} className="flex items-center gap-2 px-1 pb-2 text-lg font-extrabold text-ink">
            {t(`categories.${group.category}`)}
            <span className="rounded-full bg-accent-tint px-2 py-0.5 text-[13px] font-bold">{group.items.length}</span>
          </h3>
          <ul className="flex flex-col divide-y divide-line">
            {group.items.map((product) => {
              const subtitle =
                product.parts.length > 1
                  ? `${product.parts.map((p) => formatNumber(p.quantity, i18n.language)).join(' + ')} ${t(`units.${product.unit}`)}`
                  : product.parts[0]?.title ?? '';
              return (
                <li key={product.productKey} className="flex items-center gap-3 py-3">
                  <PurchasedCheckbox name={product.name} unit={product.unit} purchased={product.purchased} />
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-base ${product.purchased ? 'text-ink-muted line-through' : 'text-ink'}`}>{product.name}</p>
                    <p className="truncate text-[13px] text-ink-muted">{subtitle}</p>
                  </div>
                  <ProductQuantity product={product} />
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Summary({ list }: { list: ShoppingListData }) {
  const { t } = useTranslation();
  const { recipes, uniqueProducts, purchased, remaining } = list.summary;
  const pct = uniqueProducts ? Math.round((purchased / uniqueProducts) * 100) : 0;
  return (
    <aside className="flex flex-col gap-4 rounded-r24 bg-card p-6 shadow-card lg:sticky lg:top-8" aria-labelledby="sum-title">
      <div className="flex items-center justify-between gap-2">
        <h2 id="sum-title" className="text-2xl font-extrabold text-ink">{t('shopping.summaryTitle')}</h2>
        {list.status === 'confirmed' && (
          <span className="rounded-full bg-accent-tint px-3 py-1 text-[13px] font-bold text-ink">{t('shopping.confirmed')}</span>
        )}
      </div>
      <dl className="flex flex-col gap-2 text-base">
        <div className="flex justify-between"><dt className="text-ink-muted">{t('shopping.summaryRecipes')}</dt><dd className="font-bold text-ink">{recipes}</dd></div>
        <div className="flex justify-between"><dt className="text-ink-muted">{t('shopping.summaryProducts')}</dt><dd className="font-bold text-ink">{uniqueProducts}</dd></div>
        <div className="flex justify-between"><dt className="text-ink-muted">{t('shopping.summaryBought')}</dt><dd className="font-bold text-ink">{purchased}</dd></div>
        <div className="flex justify-between"><dt className="text-ink-muted">{t('shopping.summaryRemaining')}</dt><dd className="font-bold text-ink">{remaining}</dd></div>
      </dl>
      <div>
        <div className="h-2 overflow-hidden rounded-full bg-warm" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t('shopping.progress')}>
          <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1 text-[13px] text-ink-muted">{pct}%</p>
      </div>
      <ShoppingActions confirmed={list.status === 'confirmed'} />
    </aside>
  );
}

export function ShoppingList() {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useGetShoppingListQuery();
  const [view, setView] = useState<View>('recipes');

  if (isLoading) return <div className="h-64 animate-pulse rounded-r24 bg-card" aria-hidden />;
  if (isError || !data) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-r24 bg-card p-8">
        <p className="text-base text-ink">{t('shopping.loadError')}</p>
        <Button variant="secondary" onClick={() => void refetch()}>{t('home.retry')}</Button>
      </div>
    );
  }
  if (data.summary.recipes === 0) return <EmptyState />;

  const tab = (id: View, label: string) => (
    <button
      key={id}
      type="button"
      role="tab"
      aria-selected={view === id}
      onClick={() => setView(id)}
      className={[
        'flex h-10 flex-1 items-center justify-center rounded-[10px] px-4 text-base',
        view === id ? 'bg-accent-tint font-extrabold text-ink' : 'text-ink-muted hover:text-ink',
      ].join(' ')}
    >
      {label}
    </button>
  );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
      <div className="flex min-w-0 flex-col gap-6">
        <div role="tablist" aria-label={t('shopping.title')} className="flex h-12 max-w-md gap-1 rounded-r12 bg-card p-1">
          {tab('recipes', t('shopping.viewRecipes'))}
          {tab('products', t('shopping.viewProducts'))}
        </div>
        {view === 'recipes' ? <ByRecipes entries={data.byRecipe} /> : <ByProducts groups={data.byProduct} />}
      </div>
      <Summary list={data} />
    </div>
  );
}
