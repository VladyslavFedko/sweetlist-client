import { ChefHat, Cloud, HardDrive, Timer, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { formatAmount, formatDuration } from '@/entities/recipe';
import type { RecipeDetail } from '@/entities/recipe';
import { assetUrl } from '@/shared/config/env';
import { Avatar } from '@/shared/ui/Avatar';
import { TagPill } from '@/shared/ui/Chip';

interface RecipeViewProps {
  recipe: RecipeDetail;
  toolbar?: ReactNode;
}

export function RecipeView({ recipe, toolbar }: RecipeViewProps) {
  const { t, i18n } = useTranslation();
  const photo = assetUrl(recipe.photoUrl);
  const StorageIcon = recipe.storageMode === 'cloud' ? Cloud : HardDrive;
  const servings = t(`recipe.servings.${recipe.servingsUnit}`, { count: recipe.servings });

  return (
    <div className="flex flex-col gap-6">
      {toolbar}

      <section className="grid gap-6 rounded-r24 bg-card p-4 shadow-card sm:p-6 lg:grid-cols-[minmax(0,420px)_1fr]" aria-labelledby="recipe-title">
        <div className="h-64 overflow-hidden rounded-r16 bg-accent-tint lg:h-full lg:min-h-[280px]">
          {photo ? (
            <img src={photo} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-accent"><ChefHat size={56} aria-hidden /></div>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h1 id="recipe-title" className="text-[32px] font-extrabold leading-10 text-ink">{recipe.title}</h1>
            {recipe.description && <p className="whitespace-pre-line text-base text-ink-muted">{recipe.description}</p>}
          </div>

          <ul className="flex flex-wrap gap-2 text-[13px] text-ink">
            <li className="inline-flex h-8 items-center gap-1.5 rounded-full bg-warm px-3"><Timer size={14} aria-hidden />{formatDuration(recipe.prepTimeMinutes, t)}</li>
            <li className="inline-flex h-8 items-center gap-1.5 rounded-full bg-warm px-3"><Users size={14} aria-hidden />{servings}</li>
            <li className="inline-flex h-8 items-center gap-1.5 rounded-full bg-warm px-3">
              <StorageIcon size={14} aria-hidden />
              {recipe.storageMode === 'cloud' ? t('recipe.storage.cloud') : t('recipe.storage.local')}
            </li>
          </ul>

          {recipe.restTimeMinutes > 0 && (
            <p className="rounded-r12 bg-accent-tint px-4 py-3 text-[13px] text-ink">
              {t('recipe.restNote', {
                prep: formatDuration(recipe.prepTimeMinutes, t),
                rest: formatDuration(recipe.restTimeMinutes, t),
              })}
            </p>
          )}

          {(recipe.tags?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-2">{recipe.tags?.map((tag) => <TagPill key={tag.id}>{tag.name}</TagPill>)}</div>
          )}

          {recipe.access !== 'owner' && recipe.author && (
            <div className="flex items-center gap-2">
              <Avatar name={recipe.author.name} src={recipe.author.avatarUrl} size={32} />
              <span className="text-[13px] text-ink-muted">{t('recipe.by', { name: recipe.author.name })}</span>
            </div>
          )}
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
        <section className="flex flex-col gap-3 rounded-r24 bg-card p-6 shadow-card" aria-labelledby="ing-title">
          <h2 id="ing-title" className="text-2xl font-extrabold text-ink">{t('recipe.ingredients')}</h2>
          <ul className="flex flex-col divide-y divide-line">
            {recipe.ingredients.map((ing) => (
              <li key={ing.id} className="flex items-center justify-between gap-4 py-3">
                <span className="text-base text-ink">{ing.name}</span>
                <span className="shrink-0 text-base font-bold text-ink">{formatAmount(ing.quantity, ing.unit, t, i18n.language)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-4 rounded-r24 bg-card p-6 shadow-card" aria-labelledby="steps-title">
          <h2 id="steps-title" className="text-2xl font-extrabold text-ink">{t('recipe.steps')}</h2>
          <ol className="flex flex-col gap-5">
            {recipe.steps.map((step, i) => (
              <li key={step.id} className="flex gap-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-tint text-[13px] font-extrabold text-ink">{i + 1}</span>
                <div className="flex min-w-0 flex-col gap-1">
                  {step.title && <h3 className="text-lg font-bold text-ink">{step.title}</h3>}
                  <p className="whitespace-pre-line text-base text-ink-muted">{step.instruction}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
