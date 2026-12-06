import { baseApi } from '@/shared/api/baseApi';
import type { DataEnvelope, ListEnvelope } from '@/shared/api/baseApi';
import type { CommunityParams, CommunityRecipe, CommunityRecipeDetail, RatingSummary } from '../model/types';

const unwrap = <T>(res: DataEnvelope<T>) => res.data;

export const communityApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    listCommunity: build.query<ListEnvelope<CommunityRecipe>, CommunityParams>({
      query: (params) => ({ url: '/community/recipes', params }),
    }),

    getCommunityRecipe: build.query<CommunityRecipeDetail, string>({
      query: (id) => `/community/recipes/${id}`,
      transformResponse: unwrap<CommunityRecipeDetail>,
    }),

    rateRecipe: build.mutation<RatingSummary, { id: string; value: number; comment: string | null }>({
      query: ({ id, value, comment }) => ({ url: `/community/recipes/${id}/rating`, method: 'PUT', body: { value, comment } }),
      transformResponse: unwrap<RatingSummary>,
    }),

    removeRating: build.mutation<RatingSummary, string>({
      query: (id) => ({ url: `/community/recipes/${id}/rating`, method: 'DELETE' }),
      transformResponse: unwrap<RatingSummary>,
    }),

    /** "Додати до моїх рецептів": makes a private copy and returns its id. */
    copyToMine: build.mutation<{ recipeId: string; created: boolean }, string>({
      query: (id) => ({ url: `/community/recipes/${id}/copy`, method: 'POST' }),
      transformResponse: unwrap<{ recipeId: string; created: boolean }>,
      invalidatesTags: ['Recipe'],
    }),
  }),
});

export const {
  useListCommunityQuery,
  useGetCommunityRecipeQuery,
  useRateRecipeMutation,
  useRemoveRatingMutation,
  useCopyToMineMutation,
} = communityApi;
