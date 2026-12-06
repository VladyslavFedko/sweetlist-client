import { ChefHat, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGetCommunityRecipeQuery } from '@/entities/community';
import type { RatingSummary } from '@/entities/community';
import { formatAmount, formatDuration } from '@/entities/recipe';
import { AddToMineButton } from '@/features/add-to-my-recipes';
import { RecipeRatingBlock } from '@/features/rate-recipe';
import { assetUrl } from '@/shared/config/env';
import { formatNumber } from '@/shared/lib/format';
import { Avatar } from '@/shared/ui/Avatar';
import { Button } from '@/shared/ui/Button';
import { TagPill } from '@/shared/ui/Chip';
import { Modal } from '@/shared/ui/Modal';
import { useToast } from '@/shared/ui/Toast';

interface CommunityRecipeModalProps {
  recipeId: string;
  onClose: () => void;
  /** Keeps the card in the feed in sync after rating or adding. */
  onPatch: (patch: Partial<RatingSummary> & { addedRecipeId?: string | null }) => void;
  onPremiumRequired: () => void;
}

/** "Рецепт спільноти": full recipe, rating block and the sticky actions. */
export function CommunityRecipeModal({ recipeId, onClose, onPatch, onPremiumRequired }: CommunityRecipeModalProps) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const { data, isLoading, isError, refetch } = useGetCommunityRecipeQuery(recipeId, { refetchOnMountOrArgChange: true });
  // Newer values from the user's own actions win over the fetched copy.
  const [override, setOverride] = useState<(Partial<RatingSummary> & { addedRecipeId?: string | null }) | null>(null);
  const recipe = data ? { ...data, ...override } : null;

  const patch = (next: Partial<RatingSummary> & { addedRecipeId?: string | null }) => {
    setOverride((prev) => ({ ...prev, ...next }));
    onPatch(next);
  };

  const share = async () => {
    const url = `${window.location.origin}/community?recipe=${recipeId}`;
    try {
      await navigator.clipboard.writeText(url);
      toast(t('community.linkCopied'));
    } catch {
      toast(t('share.copyFailed'));
    }
  };

  const photo = assetUrl(recipe?.photoUrl);

  return (
    <Modal open onClose={onClose} title={t('community.modalTitle')} widthClass="max-w-[960px]" hideClose>
      <div className="flex flex-col gap-6">
        <header className="flex items-center justify-between gap-4">
          <p className="text-[18px] font-extrabold text-ink">{t('community.modalTitle')}</p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-12 items-center gap-2 rounded-r12 px-4 text-base font-bold text-ink hover:bg-warm"
          >
            {t('common.close')}
            <X size={18} aria-hidden />
          </button>
        </header>

        {isLoading && <div className="h-96 animate-pulse rounded-r16 bg-warm" aria-hidden />}

        {isError && (
          <div className="flex flex-col items-start gap-3">
            <p className="text-base text-ink">{t('recipe.notFound')}</p>
            <Button variant="secondary" onClick={() => void refetch()}>{t('home.retry')}</Button>
          </div>
        )}

        {recipe && (
          <>
            <div className="flex flex-col gap-4">
              <div className="flex h-56 items-center justify-center overflow-hidden rounded-r16 bg-accent-tint text-accent">
                {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : <ChefHat size={48} aria-hidden />}
              </div>

              <h2 className="text-[32px] font-extrabold leading-10 text-ink">{recipe.title}</h2>

              {recipe.author && (
                <div className="flex items-center gap-2">
                  <Avatar name={recipe.author.name} src={recipe.author.avatarUrl} size={32} />
                  <div className="text-[13px] leading-[1.4]">
                    <p className="text-ink">{recipe.author.name}</p>
                    <p className="text-ink-muted">@{recipe.author.username}</p>
                  </div>
                </div>
              )}

              {(recipe.tags?.length ?? 0) > 0 && (
                <div className="flex flex-wrap gap-2">{recipe.tags?.map((tag) => <TagPill key={tag.id}>{tag.name}</TagPill>)}</div>
              )}

              <p className="text-base text-ink">
                {formatDuration(recipe.prepTimeMinutes, t)} · {t(`recipe.servings.${recipe.servingsUnit}`, { count: recipe.servings })}
                {recipe.ratingCount > 0 && (
                  <>
                    {' '}· <span className="text-accent-pressed">★</span> {formatNumber(recipe.ratingAverage, i18n.language)} ({recipe.ratingCount})
                  </>
                )}
              </p>

              {recipe.description && <p className="whitespace-pre-line text-base text-ink-muted">{recipe.description}</p>}
            </div>

            <div className="grid gap-6 md:grid-cols-[280px_minmax(0,1fr)]">
              <section aria-labelledby="cm-ing" className="flex flex-col gap-3">
                <div>
                  <h3 id="cm-ing" className="text-2xl font-extrabold text-ink">{t('community.ingredients')}</h3>
                  <p className="text-[13px] text-ink-muted">
                    {t('community.forServings', { servings: t(`recipe.servings.${recipe.servingsUnit}`, { count: recipe.servings }) })}
                  </p>
                </div>
                <ul className="flex flex-col divide-y divide-line">
                  {recipe.ingredients.map((ing) => (
                    <li key={ing.id} className="flex justify-between gap-3 py-2 text-base">
                      <span className="text-ink">{ing.name}</span>
                      <span className="shrink-0 font-bold text-ink">{formatAmount(ing.quantity, ing.unit, t, i18n.language)}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section aria-labelledby="cm-steps" className="flex flex-col gap-3">
                <h3 id="cm-steps" className="text-2xl font-extrabold text-ink">{t('community.method')}</h3>
                <ol className="flex flex-col gap-4">
                  {recipe.steps.map((step, i) => (
                    <li key={step.id} className="flex flex-col gap-0.5">
                      <p className="text-[13px] font-bold text-accent-pressed">{t('community.step', { n: i + 1 })}</p>
                      {step.title && <p className="text-base font-bold text-ink">{step.title}</p>}
                      <p className="whitespace-pre-line text-base text-ink-muted">{step.instruction}</p>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <RecipeRatingBlock
              recipeId={recipe.id}
              recipeTitle={recipe.title}
              summary={{
                ratingAverage: recipe.ratingAverage,
                ratingCount: recipe.ratingCount,
                myRating: recipe.myRating,
                myComment: recipe.myComment,
              }}
              onChange={patch}
            />

            <div className="sticky bottom-0 -mx-6 -mb-6 flex flex-col gap-3 border-t border-line bg-elevated px-6 py-4 sm:flex-row">
              <AddToMineButton
                variant="modal"
                recipeId={recipe.id}
                addedRecipeId={recipe.addedRecipeId}
                onAdded={(copyId) => patch({ addedRecipeId: copyId })}
                onPremiumRequired={onPremiumRequired}
              />
              <Button variant="secondary" className="flex-1" onClick={() => void share()}>
                {t('community.shareLink')}
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
