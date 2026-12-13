import { baseApi } from '@/shared/api/baseApi';
import type { DataEnvelope, ListEnvelope } from '@/shared/api/baseApi';
import type {
  ListRecipesParams,
  RecipeDetail,
  RecipePayload,
  RecipeShare,
  RecipeSummary,
  ShareLink,
} from '../model/types';

const unwrap = <T>(res: DataEnvelope<T>) => res.data;

export const recipeApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    listRecipes: build.query<ListEnvelope<RecipeSummary>, ListRecipesParams | void>({
      query: (params) => ({ url: '/recipes', params: params ?? undefined }),
      providesTags: (res) => [
        'Recipe',
        ...(res?.data ?? []).map((r) => ({ type: 'Recipe' as const, id: r.id })),
      ],
    }),

    getRecipe: build.query<RecipeDetail, string>({
      query: (id) => `/recipes/${id}`,
      transformResponse: unwrap<RecipeDetail>,
      providesTags: (_r, _e, id) => [{ type: 'Recipe', id }],
    }),

    /** Public read-only view via a share link (no auth). */
    getSharedRecipe: build.query<RecipeDetail, string>({
      query: (token) => `/shared/${token}`,
      transformResponse: unwrap<RecipeDetail>,
    }),

    createRecipe: build.mutation<RecipeDetail, RecipePayload>({
      query: (body) => ({ url: '/recipes', method: 'POST', body }),
      transformResponse: unwrap<RecipeDetail>,
      invalidatesTags: ['Recipe'],
    }),

    updateRecipe: build.mutation<RecipeDetail, { id: string; body: Partial<RecipePayload> }>({
      query: ({ id, body }) => ({ url: `/recipes/${id}`, method: 'PATCH', body }),
      transformResponse: unwrap<RecipeDetail>,
      invalidatesTags: ['Recipe', 'Shopping'],
    }),

    deleteRecipe: build.mutation<void, string>({
      query: (id) => ({ url: `/recipes/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Recipe', 'Shopping'],
    }),

    uploadRecipePhoto: build.mutation<{ photoUrl: string }, { id: string; file: File }>({
      query: ({ id, file }) => {
        const body = new FormData();
        body.append('photo', file);
        return { url: `/recipes/${id}/photo`, method: 'POST', body };
      },
      transformResponse: unwrap<{ photoUrl: string }>,
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Recipe', id }, 'Recipe'],
    }),

    deleteRecipePhoto: build.mutation<void, string>({
      query: (id) => ({ url: `/recipes/${id}/photo`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, id) => [{ type: 'Recipe', id }, 'Recipe'],
    }),

    createShareLink: build.mutation<ShareLink, string>({
      query: (id) => ({ url: `/recipes/${id}/share-link`, method: 'POST' }),
      transformResponse: unwrap<ShareLink>,
      invalidatesTags: (_r, _e, id) => [{ type: 'Recipe', id }],
    }),

    revokeShareLink: build.mutation<void, string>({
      query: (id) => ({ url: `/recipes/${id}/share-link`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, id) => [{ type: 'Recipe', id }],
    }),

    listShares: build.query<RecipeShare[], string>({
      query: (id) => `/recipes/${id}/shares`,
      transformResponse: unwrap<RecipeShare[]>,
      providesTags: (_r, _e, id) => [{ type: 'Shares', id }],
    }),

    shareRecipe: build.mutation<RecipeShare, { id: string; identifier: string }>({
      query: ({ id, identifier }) => ({ url: `/recipes/${id}/shares`, method: 'POST', body: { identifier } }),
      transformResponse: unwrap<RecipeShare>,
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Shares', id }],
    }),

    revokeShare: build.mutation<void, { id: string; userId: string }>({
      query: ({ id, userId }) => ({ url: `/recipes/${id}/shares/${userId}`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Shares', id }],
    }),

    /**
     * Multi-select delete. scope `mine` deletes the user's own recipes; `received` only removes the recipes
     * shared with the user from their list (the authors' originals stay).
     */
    bulkDeleteRecipes: build.mutation<
      { scope: 'mine' | 'received'; requested: number; affected: number },
      { scope: 'mine' | 'received'; ids: string[] }
    >({
      query: (body) => ({ url: '/recipes/bulk-delete', method: 'POST', body }),
      transformResponse: unwrap<{ scope: 'mine' | 'received'; requested: number; affected: number }>,
      invalidatesTags: ['Recipe', 'Shopping'],
    }),

    leaveShare: build.mutation<void, string>({
      query: (id) => ({ url: `/recipes/${id}/shares/me`, method: 'DELETE' }),
      invalidatesTags: ['Recipe'],
    }),
  }),
});

export const {
  useListRecipesQuery,
  useGetRecipeQuery,
  useGetSharedRecipeQuery,
  useCreateRecipeMutation,
  useUpdateRecipeMutation,
  useDeleteRecipeMutation,
  useUploadRecipePhotoMutation,
  useDeleteRecipePhotoMutation,
  useCreateShareLinkMutation,
  useRevokeShareLinkMutation,
  useListSharesQuery,
  useShareRecipeMutation,
  useRevokeShareMutation,
  useLeaveShareMutation,
  useBulkDeleteRecipesMutation,
} = recipeApi;
