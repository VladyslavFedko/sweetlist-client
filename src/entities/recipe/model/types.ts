export const INGREDIENT_UNITS = ['g', 'kg', 'ml', 'l', 'pcs', 'tsp', 'tbsp', 'pinch'] as const;
export const INGREDIENT_CATEGORIES = ['dairy', 'dry', 'eggs', 'other'] as const;
export const SERVINGS_UNITS = ['portions', 'pieces'] as const;

export type IngredientUnit = (typeof INGREDIENT_UNITS)[number];
export type IngredientCategory = (typeof INGREDIENT_CATEGORIES)[number];
export type ServingsUnit = (typeof SERVINGS_UNITS)[number];
export type StorageMode = 'local' | 'cloud';
export type RecipeAccess = 'owner' | 'shared' | 'catalog';
export type RecipeScope = 'mine' | 'received' | 'catalog';
export type RecipeSort = 'newest' | 'oldest' | 'title' | 'time';

export interface RecipeTag {
  id: string;
  name: string;
}

export interface RecipeAuthor {
  id: string;
  name: string;
  username: string;
  avatarUrl: string | null;
}

export interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: IngredientUnit;
  category: IngredientCategory;
  position: number;
}

export interface RecipeStep {
  id: string;
  title: string;
  instruction: string;
  position: number;
}

/** Recipe as returned by `GET /recipes` (list items carry author + tags, no ingredients/steps). */
export interface RecipeSummary {
  id: string;
  title: string;
  description: string;
  photoUrl: string | null;
  prepTimeMinutes: number;
  restTimeMinutes: number;
  /** Cooking temperature in °C; null/absent when not specified. */
  temperatureCelsius?: number | null;
  servings: number;
  servingsUnit: ServingsUnit;
  storageMode: StorageMode;
  isPublished: boolean;
  tags?: RecipeTag[];
  /** `null` when the author deleted their account; the recipe itself is kept. */
  author?: RecipeAuthor | null;
  access: RecipeAccess;
  createdAt: string;
  updatedAt: string;
}

/** Recipe as returned by `GET /recipes/:id` (owners also receive `shareToken`). */
export interface RecipeDetail extends RecipeSummary {
  /** The recipe was added from the community: it belongs to the user's book but can't be published. Owner view only. */
  copiedFromCommunity?: boolean;
  ingredients: Ingredient[];
  steps: RecipeStep[];
  shareToken?: string | null;
}

export interface ListRecipesParams {
  scope?: RecipeScope;
  q?: string;
  tag?: string;
  sort?: RecipeSort;
  page?: number;
  limit?: number; // backend max is 50
}

export interface IngredientInput {
  name: string;
  quantity: number;
  unit: IngredientUnit;
  category: IngredientCategory;
}

export interface StepInput {
  title: string;
  instruction: string;
}

export interface RecipePayload {
  title: string;
  description: string;
  prepTimeMinutes: number;
  restTimeMinutes: number;
  temperatureCelsius: number | null;
  servings: number;
  servingsUnit: ServingsUnit;
  storageMode: StorageMode;
  isPublished: boolean;
  tags: string[];
  ingredients: IngredientInput[];
  steps: StepInput[];
}

export interface ShareLink {
  token: string;
  url: string;
}

export interface RecipeShare {
  id: string;
  recipeId: string;
  sharedWithUserId: string;
  sharedWith: Pick<RecipeAuthor, 'id' | 'name' | 'username' | 'avatarUrl'>;
}
