import { Search, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CommunityCard } from '@/entities/community';
import { AddToMineButton } from '@/features/add-to-my-recipes';
import { DEFAULT_FILTERS, FiltersDialog, isDefaultFilters } from '@/features/community-filters';
import type { CommunityFilters } from '@/features/community-filters';
import { UpgradeDialog } from '@/features/upgrade-dialog';
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue';
import { Button } from '@/shared/ui/Button';
import { CommunityRecipeModal } from '@/widgets/community-recipe-modal';
import { useCommunityFeed } from '../model/useCommunityFeed';

interface CommunityFeedProps {
  /** Recipe opened in the preview (kept in the URL by the page so the link can be shared). */
  openId: string | null;
  onOpenChange: (id: string | null) => void;
}

const pill = 'flex h-11 shrink-0 items-center justify-center rounded-r12 bg-warm px-3 text-[14px] font-bold text-ink hover:bg-accent-tint';

export function CommunityFeed({ openId, onOpenChange }: CommunityFeedProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<CommunityFilters>(DEFAULT_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const q = useDebouncedValue(query.trim());

  const feed = useCommunityFeed({
    q: q || undefined,
    sort: filters.sort,
    minRating: filters.minRating || undefined,
  });

  const searching = q !== '' || filters.minRating !== 0;
  const resetAll = () => {
    setQuery('');
    setFilters(DEFAULT_FILTERS);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* ---- search + filters ---- */}
      <div className="flex flex-col gap-4">
        <label className="flex h-12 items-center gap-3 rounded-r12 bg-canvas px-4 focus-within:ring-2 focus-within:ring-accent">
          <Search size={20} className="shrink-0 text-ink-muted" aria-hidden />
          <input
            type="search"
            value={query}
            maxLength={100}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('community.searchPlaceholder')}
            aria-label={t('community.searchPlaceholder')}
            className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-muted focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t('community.clearSearch')}
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-warm hover:text-ink"
            >
              <X size={18} aria-hidden />
            </button>
          )}
        </label>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <button type="button" className={pill} onClick={() => setFiltersOpen(true)}>
            {t('community.sortPill', { label: t(`community.sortNames.${filters.sort}`) })}
          </button>
          <button type="button" className={pill} onClick={() => setFiltersOpen(true)}>
            {t('community.ratingPill')}
          </button>
          {filters.minRating > 0 && (
            <button
              type="button"
              onClick={() => setFilters({ ...filters, minRating: 0 })}
              aria-label={t('community.removeFilter')}
              className="flex h-8 items-center gap-1.5 rounded-full bg-accent-tint px-3 text-[13px] font-bold text-ink"
            >
              {t('community.filters.minRating', { n: filters.minRating })}
              <X size={14} aria-hidden />
            </button>
          )}
          {!isDefaultFilters(filters) && (
            <button type="button" onClick={() => setFilters(DEFAULT_FILTERS)} className="text-[13px] text-ink underline">
              {t('community.resetFilters')}
            </button>
          )}
          {!feed.isLoading && !feed.isError && (
            <p className="ml-auto text-[13px] text-ink-muted">{t('home.recipesCount', { count: feed.total })}</p>
          )}
        </div>
      </div>

      {/* ---- states ---- */}
      {feed.isError && (
        <div className="flex flex-col items-start gap-3 rounded-r24 bg-card p-8">
          <p className="text-base text-ink">{t('community.loadError')}</p>
          <Button variant="secondary" onClick={() => void feed.refetch()}>{t('home.retry')}</Button>
        </div>
      )}

      {feed.isLoading && (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-hidden>
          {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-[345px] animate-pulse rounded-r24 bg-card" />)}
        </div>
      )}

      {!feed.isLoading && !feed.isError && feed.items.length === 0 && (
        <div className="mx-auto flex max-w-sm flex-col items-center gap-3 rounded-r24 bg-card p-8 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-accent-tint text-accent"><Search size={22} aria-hidden /></div>
          <h2 className="text-2xl font-extrabold text-ink">{t('community.emptyTitle')}</h2>
          <p className="text-base text-ink-muted">{searching ? t('community.emptyText') : t('community.emptyNone')}</p>
          {searching && <Button variant="secondary" onClick={resetAll}>{t('community.clearSearch')}</Button>}
        </div>
      )}

      {/* ---- grid ---- */}
      {feed.items.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {feed.items.map((recipe) => (
            <CommunityCard
              key={recipe.id}
              recipe={recipe}
              onOpen={() => onOpenChange(recipe.id)}
              action={
                <AddToMineButton
                  variant="card"
                  recipeId={recipe.id}
                  addedRecipeId={recipe.addedRecipeId}
                  onAdded={(copyId) => feed.patchItem(recipe.id, { addedRecipeId: copyId })}
                  onPremiumRequired={() => setUpgradeOpen(true)}
                />
              }
            />
          ))}
        </div>
      )}

      {feed.items.length > 0 && (
        <div className="flex flex-col items-center gap-2">
          {feed.items.length < feed.total && (
            <Button variant="secondary" loading={feed.isLoadingMore} onClick={feed.loadMore}>{t('community.showMore')}</Button>
          )}
          <p className="text-[13px] text-ink-muted">
            {t('community.shown', { count: feed.total, shown: feed.items.length })}
          </p>
        </div>
      )}

      <FiltersDialog key={`${filtersOpen}-${filters.sort}-${filters.minRating}`} open={filtersOpen} onClose={() => setFiltersOpen(false)} value={filters} onApply={setFilters} />

      <UpgradeDialog open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />

      {openId && (
        <CommunityRecipeModal
          recipeId={openId}
          onClose={() => onOpenChange(null)}
          onPatch={(patch) => feed.patchItem(openId, patch)}
          onPremiumRequired={() => setUpgradeOpen(true)}
        />
      )}
    </div>
  );
}
