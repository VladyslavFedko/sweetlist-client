import type {
  IngredientCategory,
  IngredientUnit,
  ServingsUnit,
} from '@/entities/recipe';

export interface ShoppingRecipeIngredient {
  productKey: string;
  name: string;
  unit: IngredientUnit;
  category: IngredientCategory;
  quantity: number;
  purchased: boolean;
}

export interface ShoppingRecipeEntry {
  recipeId: string;
  title: string;
  servings: number;
  servingsUnit: ServingsUnit;
  ingredients: ShoppingRecipeIngredient[];
}

export interface ShoppingProduct {
  productKey: string;
  name: string;
  unit: IngredientUnit;
  category: IngredientCategory;
  computedQuantity: number;
  /** Effective quantity (manual override, else computed). */
  quantity: number;
  edited: boolean;
  purchased: boolean;
  parts: { recipeId: string; title: string; quantity: number }[];
}

export interface ShoppingCategoryGroup {
  category: IngredientCategory;
  items: ShoppingProduct[];
}

export interface ShoppingList {
  status: 'draft' | 'confirmed';
  confirmedAt: string | null;
  summary: {
    recipes: number;
    uniqueProducts: number;
    purchased: number;
    remaining: number;
  };
  byRecipe: ShoppingRecipeEntry[];
  byProduct: ShoppingCategoryGroup[];
}
