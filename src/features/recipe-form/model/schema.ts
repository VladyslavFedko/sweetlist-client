import { z } from 'zod';
import { INGREDIENT_CATEGORIES, INGREDIENT_UNITS, SERVINGS_UNITS } from '@/entities/recipe';
import type {
  IngredientCategory,
  IngredientUnit,
  RecipeDetail,
  RecipePayload,
  ServingsUnit,
  StorageMode,
} from '@/entities/recipe';
import { parseDecimal } from '@/shared/lib/format';

// Mirrors backend `src/validators/recipe.ts`. Messages are i18n keys.
const positiveNumber = (v: string) => {
  const n = parseDecimal(v);
  return n !== null && n > 0 && n <= 1_000_000;
};

export const recipeFormSchema = z.object({
  title: z.string().trim().min(1, 'validation.required').max(120, 'validation.max120'),
  description: z.string().trim().max(1000, 'validation.max1000'),
  prepTimeMinutes: z.number().int().min(0).max(60 * 24 * 7, 'validation.timeTooLong'),
  restTimeMinutes: z.number().int().min(0).max(60 * 24 * 30, 'validation.timeTooLong'),
  servings: z
    .string()
    .trim()
    .min(1, 'validation.required')
    .refine((v) => /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 1000, 'validation.servings'),
  servingsUnit: z.enum(SERVINGS_UNITS),
  storageMode: z.enum(['local', 'cloud']),
  isPublished: z.boolean(),
  tags: z.array(z.string().trim().min(1).max(30)).max(10, 'validation.tooManyTags'),
  ingredients: z
    .array(
      z.object({
        name: z.string().trim().min(1, 'validation.required').max(120, 'validation.max120'),
        quantity: z.string().trim().min(1, 'validation.required').refine(positiveNumber, 'validation.positiveNumber'),
        unit: z.enum(INGREDIENT_UNITS),
        category: z.enum(INGREDIENT_CATEGORIES),
      }),
    )
    .min(1, 'validation.addIngredient')
    .max(100),
  steps: z
    .array(
      z.object({
        title: z.string().trim().max(120, 'validation.max120'),
        instruction: z.string().trim().min(1, 'validation.required').max(2000, 'validation.max2000'),
      }),
    )
    .min(1, 'validation.addStep')
    .max(100),
});

export interface RecipeFormValues {
  title: string;
  description: string;
  prepTimeMinutes: number;
  restTimeMinutes: number;
  servings: string;
  servingsUnit: ServingsUnit;
  storageMode: StorageMode;
  isPublished: boolean;
  tags: string[];
  ingredients: { name: string; quantity: string; unit: IngredientUnit; category: IngredientCategory }[];
  steps: { title: string; instruction: string }[];
}

export const emptyIngredient = (): RecipeFormValues['ingredients'][number] => ({
  name: '',
  quantity: '',
  unit: 'g',
  category: 'other',
});
export const emptyStep = (): RecipeFormValues['steps'][number] => ({ title: '', instruction: '' });

export function emptyRecipeForm(): RecipeFormValues {
  return {
    title: '',
    description: '',
    prepTimeMinutes: 0,
    restTimeMinutes: 0,
    servings: '4',
    servingsUnit: 'portions',
    storageMode: 'cloud',
    isPublished: false,
    tags: [],
    ingredients: [emptyIngredient()],
    steps: [emptyStep()],
  };
}

export function toFormValues(recipe: RecipeDetail): RecipeFormValues {
  return {
    title: recipe.title,
    description: recipe.description,
    prepTimeMinutes: recipe.prepTimeMinutes,
    restTimeMinutes: recipe.restTimeMinutes,
    servings: String(recipe.servings),
    servingsUnit: recipe.servingsUnit,
    storageMode: recipe.storageMode,
    isPublished: recipe.isPublished,
    tags: (recipe.tags ?? []).map((t) => t.name),
    ingredients: recipe.ingredients.map((i) => ({
      name: i.name,
      quantity: String(i.quantity),
      unit: i.unit,
      category: i.category,
    })),
    steps: recipe.steps.map((s) => ({ title: s.title, instruction: s.instruction })),
  };
}

export function toPayload(values: RecipeFormValues): RecipePayload {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    prepTimeMinutes: values.prepTimeMinutes,
    restTimeMinutes: values.restTimeMinutes,
    servings: Number(values.servings),
    servingsUnit: values.servingsUnit,
    storageMode: values.storageMode,
    isPublished: values.isPublished,
    tags: values.tags,
    ingredients: values.ingredients.map((i) => ({
      name: i.name.trim(),
      quantity: parseDecimal(i.quantity) ?? 0,
      unit: i.unit,
      category: i.category,
    })),
    steps: values.steps.map((s) => ({ title: s.title.trim(), instruction: s.instruction.trim() })),
  };
}
