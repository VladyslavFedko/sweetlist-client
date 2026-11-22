import { Crown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { RecipeCard, useListRecipesQuery } from '@/entities/recipe';
import type { RecipeScope, RecipeSort } from '@/entities/recipe';
import { SearchBar } from '@/features/search-recipes';
import { InListBadge, ShoppingToggle, useShoppingMembership } from '@/features/shopping-toggle';
import { parseApiError } from '@/shared/api/errors';
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue';
import { Button } from '@/shared/ui/Button';
import { Chip } from '@/shared/ui/Chip';
import { Select } from '@/shared/ui/Select';
import { linkButton } from '@/shared/ui/linkStyles';

const SCOPES: RecipeScope[] = ['mine', 'received', 'catalog'];
const SORTS: RecipeSort[] = ['newest', 'oldest', 'title', 'time'];
const PAGE_SIZE = 12;

function isScope(v: string | null): v is RecipeScope {
  return SCOPES.includes(v as RecipeScope);
}
function isSort(v: string | null): v is RecipeSort {
  return SORTS.includes(v as RecipeSort);
}

export function RecipesBrowser() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const scope: RecipeScope = isScope(params.get('scope')) ? (params.get('scope') as RecipeScope) : 'mine';
  const sort: RecipeSort = isSort(params.get('sort')) ? (params.get('sort') as RecipeSort) : 'newest';
  const tag = params.get('tag') ?? undefined;
  const page = Math.max(1, Number(params.get('page')) || 1);

  const [query, setQuery] = useState(params.get('q') ?? '');
  const debounced = useDebouncedValue(query.trim());
  const inList = useShoppingMembership();

  // Keep URL and filters in sync; any filter change returns to page 1.
  const update = (changes: Record<string, string | undefined>, resetPage = true) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (resetPage) next.delete('page');
    setParams(next, { replace: true });
  };

  useEffect(() => {
    if ((params.get('q') ?? '') !== debounced) update({ q: debounced || undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const { data, currentData, isLoading, isFetching, isError, error, refetch } = useListRecipesQuery({
    scope,
    sort,
    page,
    limit: PAGE_SIZE,
    q: debounced || undefined,
    tag,
  });

  // Tag chips come from recipes seen without a tag filter, so the chip list doesn't collapse when one is chosen.
  const [tags, setTags] = useState<string[]>([]);
  useEffect(() => setTags([]), [scope]);
  useEffect(() => {
    if (tag || !currentData) return;
    setTags((prev) => {
      const known = new Map(prev.map((name) => [name.toLowerCase(), name]));
      for (const r of currentData.data) for (const tg of r.tags ?? []) if (!known.has(tg.name.toLowerCase())) known.set(tg.name.toLowerCase(), tg.name);
      return known.size === prev.length ? prev : [...known.values()];
    });
  }, [currentData, tag]);

  const recipes = data?.data ?? [];
  const meta = data?.meta;
  const premiumLocked = isError && parseApiError(error).code === 'PREMIUM_REQUIRED';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-[32px] font-extrabold leading-10 text-ink">{t('recipes.title')}</h1>
          <p className="text-base text-ink-muted">
            {meta && !isError ? t('home.recipesCount', { count: meta.total }) : t('recipes.subtitle')}
          </p>
        </div>
        <Link to="/recipes/new" className={linkButton.primary}>{t('home.addRecipe')}</Link>
      </div>

      <div role="tablist" aria-label={t('recipes.title')} className="flex h-12 max-w-xl gap-1 rounded-r12 bg-card p-1">
        {SCOPES.map((s) => (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={scope === s}
            onClick={() => update({ scope: s === 'mine' ? undefined : s, tag: undefined })}
            className={[
              'flex flex-1 items-center justify-center gap-1.5 rounded-[10px] px-3 text-base',
              scope === s ? 'bg-accent-tint font-extrabold text-ink' : 'text-ink-muted hover:text-ink',
            ].join(' ')}
          >
            {s === 'catalog' && <Crown size={16} aria-hidden />}
            {t(`recipes.tabs.${s}`)}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
        <SearchBar value={query} onChange={setQuery} />
        <Select
          label={t('recipes.sortLabel')}
          hideLabel
          value={sort}
          onChange={(e) => update({ sort: e.target.value === 'newest' ? undefined : e.target.value })}
          className="h-12 py-0"
        >
          {SORTS.map((s) => (
            <option key={s} value={s}>{t(`recipes.sort.${s}`)}</option>
          ))}
        </Select>
      </div>

      {tags.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label={t('recipes.tags')}>
          <Chip selected={!tag} onClick={() => update({ tag: undefined })}>{t('home.all')}</Chip>
          {tags.map((name) => (
            <Chip key={name} selected={tag?.toLowerCase() === name.toLowerCase()} onClick={() => update({ tag: tag?.toLowerCase() === name.toLowerCase() ? undefined : name })}>
              {name}
            </Chip>
          ))}
        </div>
      )}

      <section aria-busy={isFetching} aria-label={t(`recipes.tabs.${scope}`)} className="flex flex-col gap-6">
        {isLoading && (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-hidden>
            {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-[360px] animate-pulse rounded-r24 bg-card" />)}
          </div>
        )}

        {premiumLocked && (
          <div className="flex flex-col items-start gap-3 rounded-r24 bg-accent-tint p-8">
            <Crown size={28} className="text-accent" aria-hidden />
            <h2 className="text-2xl font-extrabold text-ink">{t('recipes.premiumTitle')}</h2>
            <p className="max-w-xl text-base text-ink-muted">{t('recipes.premiumText')}</p>
          </div>
        )}

        {isError && !premiumLocked && (
          <div className="flex flex-col items-start gap-3 rounded-r24 bg-card p-8">
            <p className="text-base text-ink">{t('home.loadError')}</p>
            <Button variant="secondary" onClick={() => void refetch()}>{t('home.retry')}</Button>
          </div>
        )}

        {!isLoading && !isError && recipes.length === 0 && (
          <div className="flex flex-col items-start gap-3 rounded-r24 bg-card p-8">
            <h2 className="text-2xl font-extrabold text-ink">
              {debounced || tag ? t('home.emptySearch') : t(`recipes.empty.${scope}`)}
            </h2>
            {scope === 'mine' && !debounced && !tag && (
              <Link to="/recipes/new" className={linkButton.primary}>{t('home.addRecipeShort')}</Link>
            )}
          </div>
        )}

        {recipes.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {recipes.map((recipe) => {
              const listed = inList.has(recipe.id);
              return (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  selected={listed}
                  showAuthor={scope !== 'mine'}
                  badge={listed ? <InListBadge /> : undefined}
                  photoAction={<ShoppingToggle recipeId={recipe.id} inList={listed} />}
                />
              );
            })}
          </div>
        )}

        {meta && meta.totalPages > 1 && (
          <nav aria-label={t('recipes.pagination')} className="flex items-center justify-center gap-4">
            <Button variant="secondary" disabled={page <= 1} onClick={() => update({ page: String(page - 1) }, false)}>{t('recipes.prev')}</Button>
            <span className="text-base text-ink-muted">{t('recipes.pageOf', { page: meta.page, total: meta.totalPages })}</span>
            <Button variant="secondary" disabled={page >= meta.totalPages} onClick={() => update({ page: String(page + 1) }, false)}>{t('recipes.next')}</Button>
          </nav>
        )}
      </section>
    </div>
  );
}
