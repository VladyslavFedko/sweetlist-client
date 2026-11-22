import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSetRecipeServingsMutation } from '@/entities/shopping';
import type { ShoppingRecipeEntry } from '@/entities/shopping';
import { InlineNumberEditor } from './InlineNumberEditor';

/** Servings of a recipe in the list; changing them rescales its ingredients. */
export function RecipeServings({ entry }: { entry: ShoppingRecipeEntry }) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const [setServings] = useSetRecipeServingsMutation();
  const label = t(`recipe.servings.${entry.servingsUnit}`, { count: entry.servings });

  if (editing) {
    return (
      <InlineNumberEditor
        initial={entry.servings}
        min={1}
        integer
        label={t('shopping.editServings')}
        onCancel={() => setEditing(false)}
        onSave={(value) => {
          void setServings({ recipeId: entry.recipeId, servings: value });
          setEditing(false);
        }}
      />
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-[13px] text-ink-muted">
      {label}
      <button
        type="button"
        onClick={() => setEditing(true)}
        title={t('shopping.editServings')}
        aria-label={t('shopping.editServings')}
        className="rounded-r8 p-1.5 hover:bg-warm hover:text-ink"
      >
        <Pencil size={14} aria-hidden />
      </button>
    </span>
  );
}
