import { COMMUNITY_SORTS } from '@/entities/community';
import type { CommunitySort } from '@/entities/community';

export interface CommunityFilters {
  sort: CommunitySort;
  /** 0 = any rating. */
  minRating: 0 | 3 | 4;
}

export const DEFAULT_FILTERS: CommunityFilters = { sort: 'rating_desc', minRating: 0 };
export const SORT_OPTIONS = COMMUNITY_SORTS;
export const RATING_OPTIONS = [4, 3, 0] as const;

export const isDefaultFilters = (f: CommunityFilters) =>
  f.sort === DEFAULT_FILTERS.sort && f.minRating === DEFAULT_FILTERS.minRating;
