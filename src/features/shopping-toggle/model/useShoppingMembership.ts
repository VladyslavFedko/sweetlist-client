import { useMemo } from 'react';
import { useGetShoppingListQuery } from '@/entities/shopping';

/** Ids of the recipes currently in the shopping list. */
export function useShoppingMembership(): Set<string> {
  const { data } = useGetShoppingListQuery();
  return useMemo(() => new Set(data?.byRecipe.map((r) => r.recipeId) ?? []), [data]);
}
