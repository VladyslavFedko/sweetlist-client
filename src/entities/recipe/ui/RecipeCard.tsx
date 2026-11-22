import { ChefHat, Cloud, HardDrive } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { assetUrl } from '@/shared/config/env';
import { Avatar } from '@/shared/ui/Avatar';
import { TagPill } from '@/shared/ui/Chip';
import { formatDuration } from '../lib/format';
import type { RecipeSummary } from '../model/types';

interface RecipeCardProps {
  recipe: RecipeSummary;
  /** Highlights the card (e.g. the recipe is in the shopping list). */
  selected?: boolean;
  /** Small badge in the photo corner. */
  badge?: ReactNode;
  /** Round action over the photo (e.g. add to shopping list). */
  photoAction?: ReactNode;
  /** Show the author instead of tags/storage (received and catalogue recipes). */
  showAuthor?: boolean;
}

export function RecipeCard({ recipe, selected, badge, photoAction, showAuthor }: RecipeCardProps) {
  const { t } = useTranslation();
  const photo = assetUrl(recipe.photoUrl);
  const servings = t(`recipe.servings.${recipe.servingsUnit}`, { count: recipe.servings });
  const StorageIcon = recipe.storageMode === 'cloud' ? Cloud : HardDrive;

  return (
    <article
      className={[
        'flex flex-col gap-2 rounded-r24 bg-card p-3 shadow-card',
        selected ? 'border-[1.5px] border-accent' : 'border border-line',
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
        {badge && <div className="absolute left-3 top-3">{badge}</div>}
        {photoAction && <div className="absolute right-3 top-3">{photoAction}</div>}
      </div>

      <div className="flex flex-col gap-1 px-1">
        <h3 className="text-lg font-bold leading-normal text-ink">{recipe.title}</h3>
        <p className="text-[13px] text-ink-muted">
          {formatDuration(recipe.prepTimeMinutes, t)} · {servings}
        </p>
      </div>

      {showAuthor && recipe.author ? (
        <div className="flex items-center gap-2 px-1">
          <Avatar name={recipe.author.name} src={recipe.author.avatarUrl} size={28} />
          <span className="truncate text-[13px] text-ink-muted">{recipe.author.name}</span>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {recipe.tags?.slice(0, 3).map((tag) => <TagPill key={tag.id}>{tag.name}</TagPill>)}
          <span className="inline-flex items-center gap-1 text-[13px] text-ink-muted">
            <StorageIcon size={14} aria-hidden />
            {recipe.storageMode === 'cloud' ? t('recipe.storage.cloud') : t('recipe.storage.local')}
          </span>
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
