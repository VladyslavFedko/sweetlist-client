import { ChefHat } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { assetUrl } from '@/shared/config/env';
import { TagPill } from '@/shared/ui/Chip';
import { formatDuration, formatTemperature } from '../lib/format';
import { AuthorBadge } from './AuthorBadge';
import type { RecipeSummary } from '../model/types';

interface RecipeCardProps {
  recipe: RecipeSummary;
  /** Highlights the card (e.g. the recipe is in the shopping list). */
  selected?: boolean;
  /** The card is ticked in multi-select mode. */
  picked?: boolean;
  /** Checkbox shown in the photo corner while selecting. */
  selectSlot?: ReactNode;
  /** Small badge in the photo corner. */
  badge?: ReactNode;
  /** Round action over the photo (e.g. add to shopping list). */
  photoAction?: ReactNode;
  /** Show the author instead of the tags (received and community recipes). */
  showAuthor?: boolean;
}

export function RecipeCard({ recipe, selected, picked, selectSlot, badge, photoAction, showAuthor }: RecipeCardProps) {
  const { t } = useTranslation();
  const photo = assetUrl(recipe.photoUrl);
  const servings = t(`recipe.servings.${recipe.servingsUnit}`, { count: recipe.servings });

  return (
    <article
      className={[
        'flex flex-col gap-2 rounded-r24 bg-card p-3 shadow-card',
        picked ? 'border-2 border-accent' : selected ? 'border-[1.5px] border-accent' : 'border border-line',
      ].join(' ')}
    >
      <div className="relative h-[164px] overflow-hidden rounded-r16 bg-accent-tint">
        {photo ? (
          <img src={photo} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-accent">
            <ChefHat size={40} aria-hidden />
          </div>
        )}
        {selectSlot && <div className="absolute left-3 top-3 z-10">{selectSlot}</div>}
        {badge && <div className={`absolute top-3 ${selectSlot ? 'left-14' : 'left-3'}`}>{badge}</div>}
        {photoAction && <div className="absolute right-3 top-3">{photoAction}</div>}
      </div>

      <div className="flex flex-col gap-1 px-1">
        <h3 className="text-lg font-bold leading-normal text-ink">{recipe.title}</h3>
        <p className="text-[13px] text-ink-muted">
          {formatDuration(recipe.prepTimeMinutes, t)} · {servings}
          {recipe.temperatureCelsius != null && ` · ${formatTemperature(recipe.temperatureCelsius)}`}
        </p>
      </div>

      {showAuthor ? (
        <div className="px-1">
          <AuthorBadge author={recipe.author} size={28} showUsername={false} />
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {recipe.tags?.slice(0, 3).map((tag) => <TagPill key={tag.id}>{tag.name}</TagPill>)}
        </div>
      )}

      <Link
        to={`/recipes/${recipe.id}`}
        className="mt-auto inline-flex h-12 items-center justify-center rounded-r12 bg-warm px-5 text-base font-bold text-ink hover:bg-accent-tint"
      >
        {t('recipe.view')}
      </Link>
    </article>
  );
}
