import { useCallback, useEffect, useState } from 'react';
import { useListCommunityQuery } from '@/entities/community';
import type { CommunityParams, CommunityRecipe } from '@/entities/community';

export const PAGE_SIZE = 12;

interface FeedState {
  key: string;
  page: number;
  items: CommunityRecipe[];
  total: number;
}

/**
 * "Показати ще" feed: pages are fetched one by one and appended. Local state (not the query cache)
 * holds the accumulated items, so a rating or "Додано ✓" can be patched in place without refetching.
 */
export function useCommunityFeed(filters: Omit<CommunityParams, 'page' | 'limit'>) {
  const key = JSON.stringify(filters);
  const [state, setState] = useState<FeedState>({ key, page: 1, items: [], total: 0 });
  const page = state.key === key ? state.page : 1;

  const { currentData, isFetching, isError, error, refetch } = useListCommunityQuery(
    { ...filters, page, limit: PAGE_SIZE },
    { refetchOnMountOrArgChange: true },
  );

  useEffect(() => {
    if (!currentData) return;
    setState((prev) => {
      const base = prev.key === key && page > 1 ? prev.items : [];
      const seen = new Set(base.map((item) => item.id));
      return { key, page, total: currentData.meta.total, items: [...base, ...currentData.data.filter((i) => !seen.has(i.id))] };
    });
  }, [currentData, key, page]);

  const current = state.key === key;
  const items = current ? state.items : [];

  const loadMore = useCallback(() => {
    setState((prev) => ({ ...prev, key, page: (prev.key === key ? prev.page : 1) + 1 }));
  }, [key]);

  const patchItem = useCallback((id: string, patch: Partial<CommunityRecipe>) => {
    setState((prev) => ({ ...prev, items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)) }));
  }, []);

  return {
    items,
    total: current ? state.total : 0,
    /** First page of a (new) filter set is loading. */
    isLoading: isFetching && items.length === 0,
    /** A further page is loading. */
    isLoadingMore: isFetching && items.length > 0,
    isError,
    error,
    refetch,
    loadMore,
    patchItem,
  };
}
