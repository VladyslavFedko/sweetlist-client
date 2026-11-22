export {
  shoppingApi,
  useGetShoppingListQuery,
  useAddRecipeToListMutation,
  useSetRecipeServingsMutation,
  useRemoveRecipeFromListMutation,
  useUpdateProductMutation,
  useConfirmListMutation,
  useClearListMutation,
} from './api/shoppingApi';
export type {
  ShoppingList,
  ShoppingProduct,
  ShoppingCategoryGroup,
  ShoppingRecipeEntry,
  ShoppingRecipeIngredient,
} from './model/types';
