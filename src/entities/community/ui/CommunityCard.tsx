import { ChefHat } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDuration } from '@/entities/recipe';
import { assetUrl } from '@/shared/config/env';
import { Avatar } from '@/shared/ui/Avatar';
import type { CommunityRecipe } from '../model/types';
import { RatingLine } from './RatingLine';

interface CommunityCardProps {
  recipe: CommunityRecipe;
  onOpen: () => void;
  /** Right-hand action ("+ До моїх рецептів" / "Додано ✓"). */
  action: ReactNode;
}

export function CommunityCard({ recipe, onOpen, action }: CommunityCardProps) {
  const { t } = useTranslation();
  const photo = assetUrl(recipe.photoUrl);
  const servings = t(`recipe.servings.${recipe.servingsUnit}`, { count: recipe.servings });

  return (
    <article className="flex flex-col gap-2 overflow-hidden rounded-r24 bg-card pb-4 shadow-card">
      <div className="flex flex-col gap-3 rounded-r24 bg-canvas p-3">
        <div className="flex h-28 items-center justify-center overflow-hidden rounded-r16 bg-accent-tint text-accent">
          {photo ? <img src={photo} alt="" loading="lazy" className="h-full w-full object-cover" /> : <ChefHat size={36} aria-hidden />}
        </div>
        <div className="flex flex-col gap-1.5 px-1 pb-1 leading-[1.4]">
          <h3 className="text-[18px] font-bold text-ink">{recipe.title}</h3>
          <p className="text-[13px] text-ink-muted">
            {formatDuration(recipe.prepTimeMinutes, t)} · {servings}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 px-4">
        {recipe.author && (
          <div className="flex items-center gap-2">
            <Avatar name={recipe.author.name} src={recipe.author.avatarUrl} size={32} />
            <div className="min-w-0 text-[13px]">
              <p className="truncate text-ink">{recipe.author.name}</p>
              <p className="truncate text-ink-muted">@{recipe.author.username}</p>
            </div>
          </div>
        )}
        <RatingLine average={recipe.ratingAverage} count={recipe.ratingCount} />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onOpen}
            className="flex h-11 flex-1 items-center justify-center rounded-r12 bg-warm px-3 text-[14px] font-bold text-ink hover:bg-accent-tint"
          >
            {t('community.view')}
          </button>
          {action}
        </div>
      </div>
    </article>
  );
}
