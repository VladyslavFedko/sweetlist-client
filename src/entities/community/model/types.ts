import type { RecipeDetail, RecipeSummary } from '@/entities/recipe';

export const COMMUNITY_SORTS = ['rating_desc', 'rating_asc', 'title_asc', 'title_desc'] as const;
export type CommunitySort = (typeof COMMUNITY_SORTS)[number];

/** Rating info the backend adds to every community recipe. */
export interface RatingSummary {
  ratingAverage: number;
  ratingCount: number;
  myRating: number | null;
  myComment: string | null;
}

/** `addedRecipeId` is the id of the viewer's own copy ("Додано ✓"), or null. */
export interface CommunityRecipe extends RecipeSummary, RatingSummary {
  addedRecipeId: string | null;
}

export interface CommunityRecipeDetail extends RecipeDetail, RatingSummary {
  addedRecipeId: string | null;
}

export interface CommunityParams {
  q?: string;
  tag?: string;
  /** "4★ і вище" -> 4 */
  minRating?: number;
  sort?: CommunitySort;
  page?: number;
  limit?: number; // backend max is 50
}
