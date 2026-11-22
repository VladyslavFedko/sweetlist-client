import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { baseApi } from '@/shared/api/baseApi';
import type { DataEnvelope } from '@/shared/api/baseApi';
import type { IngredientUnit } from '@/entities/recipe';
import type { ShoppingList } from '../model/types';

const unwrap = (res: DataEnvelope<ShoppingList>) => res.data;

/**
 * Every mutation answers with the whole list, so the cache is replaced from the response
 * instead of being refetched (no flicker, one round-trip).
 */
export const shoppingApi = baseApi.injectEndpoints({
  endpoints: build => {
    const replaceCache = async (
      queryFulfilled: Promise<{ data: ShoppingList }>,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      dispatch: ThunkDispatch<any, any, UnknownAction>,
    ) => {
      try {
        const { data } = await queryFulfilled;
        dispatch(
          shoppingApi.util.updateQueryData(
            'getShoppingList',
            undefined,
            () => data,
          ),
        );
      } catch {
        /* the error is surfaced by the mutation hook */
      }
    };

    return {
      getShoppingList: build.query<ShoppingList, void>({
        query: () => '/shopping-list',
        transformResponse: unwrap,
        providesTags: ['Shopping'],
      }),

      addRecipeToList: build.mutation<
        ShoppingList,
        { recipeId: string; servings?: number }
      >({
        query: body => ({
          url: '/shopping-list/recipes',
          method: 'POST',
          body,
        }),
        transformResponse: unwrap,
        onQueryStarted: (_arg, { dispatch, queryFulfilled }) =>
          replaceCache(queryFulfilled, dispatch),
      }),

      setRecipeServings: build.mutation<
        ShoppingList,
        { recipeId: string; servings: number }
      >({
        query: ({ recipeId, servings }) => ({
          url: `/shopping-list/recipes/${recipeId}`,
          method: 'PATCH',
          body: { servings },
        }),
        transformResponse: unwrap,
        onQueryStarted: (_arg, { dispatch, queryFulfilled }) =>
          replaceCache(queryFulfilled, dispatch),
      }),

      removeRecipeFromList: build.mutation<ShoppingList, string>({
        query: recipeId => ({
          url: `/shopping-list/recipes/${recipeId}`,
          method: 'DELETE',
        }),
        transformResponse: unwrap,
        onQueryStarted: (_arg, { dispatch, queryFulfilled }) =>
          replaceCache(queryFulfilled, dispatch),
      }),

      updateProduct: build.mutation<
        ShoppingList,
        {
          name: string;
          unit: IngredientUnit;
          purchased?: boolean;
          quantityOverride?: number | null;
        }
      >({
        query: body => ({ url: '/shopping-list/items', method: 'PUT', body }),
        transformResponse: unwrap,
        onQueryStarted: (_arg, { dispatch, queryFulfilled }) =>
          replaceCache(queryFulfilled, dispatch),
      }),

      confirmList: build.mutation<ShoppingList, void>({
        query: () => ({ url: '/shopping-list/confirm', method: 'POST' }),
        transformResponse: unwrap,
        onQueryStarted: (_arg, { dispatch, queryFulfilled }) =>
          replaceCache(queryFulfilled, dispatch),
      }),

      clearList: build.mutation<void, void>({
        query: () => ({ url: '/shopping-list', method: 'DELETE' }),
        invalidatesTags: ['Shopping'],
      }),
    };
  },
});

export const {
  useGetShoppingListQuery,
  useAddRecipeToListMutation,
  useSetRecipeServingsMutation,
  useRemoveRecipeFromListMutation,
  useUpdateProductMutation,
  useConfirmListMutation,
  useClearListMutation,
} = shoppingApi;
