import { Link2, Lock, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGetCommunityRecipeQuery } from '@/entities/community';
import { useCreateShareLinkMutation } from '@/entities/recipe';
import type { RecipeDetail } from '@/entities/recipe';
import { formatNumber } from '@/shared/lib/format';
import { Button } from '@/shared/ui/Button';
import { Switch } from '@/shared/ui/Switch';
import { useToast } from '@/shared/ui/Toast';
import { TagsField } from './TagsField';
import { UnpublishDialog } from './UnpublishDialog';

interface AvailabilitySectionProps {
  /** The saved recipe (edit page); absent while creating. */
  recipe?: RecipeDetail;
  isPremium: boolean;
  /** Form value: "publish after saving". */
  publish: boolean;
  onPublishChange: (publish: boolean) => void;
  tags: string[];
  onTagsChange: (tags: string[]) => void;
  onRequestPremium: () => void;
}

const chip = 'inline-flex h-8 items-center rounded-full bg-accent-tint px-3 text-[13px] font-bold text-ink';

function PremiumBadge() {
  const { t } = useTranslation();
  return (
    <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-accent-tint px-2.5 text-[13px] font-bold leading-[1.4] text-ink">
      <Sparkles size={14} className="text-accent" aria-hidden />
      {t('availability.premium')}
    </span>
  );
}

/** "Доступність": share by link (free) and publish to the community (Premium). */
export function AvailabilitySection({
  recipe,
  isPremium,
  publish,
  onPublishChange,
  tags,
  onTagsChange,
  onRequestPremium,
}: AvailabilitySectionProps) {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const [createLink, { isLoading: creatingLink }] = useCreateShareLinkMutation();
  const [askUnpublish, setAskUnpublish] = useState(false);

  const savedPublished = recipe?.isPublished ?? false;
  // Someone whose Premium ended can still take a published recipe down.
  // Added from the community: the user doesn't own it, so publishing is off the table whatever the plan is.
  const copied = recipe?.copiedFromCommunity ?? false;
  const locked = !isPremium && !savedPublished && !copied;

  const { data: stats } = useGetCommunityRecipeQuery(recipe?.id ?? '', { skip: !recipe || !savedPublished });
  const rating = stats ? { average: stats.ratingAverage, count: stats.ratingCount } : null;

  const copyLink = async () => {
    if (!recipe) return;
    try {
      const token = recipe.shareToken ?? (await createLink(recipe.id).unwrap()).token;
      await navigator.clipboard.writeText(`${window.location.origin}/r/${token}`);
      toast(t('share.copied'));
    } catch {
      toast(t('share.copyFailed'));
    }
  };

  const onToggle = (next: boolean) => {
    if (copied) return;
    if (locked) return onRequestPremium();
    if (!next && savedPublished) return setAskUnpublish(true);
    onPublishChange(next);
  };

  return (
    <section className="flex flex-col gap-6 rounded-r24 bg-card p-6" aria-labelledby="availability-title">
      <h2 id="availability-title" className="text-2xl font-extrabold text-ink">{t('availability.title')}</h2>

      {recipe && (
        <>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <p className="min-w-0 flex-1 text-[18px] leading-normal text-ink">{t('availability.linkTitle')}</p>
              <span className={chip}>{t('availability.free')}</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <p className="min-w-0 flex-1 text-base text-ink-muted">{t('availability.linkHint')}</p>
              <button
                type="button"
                disabled={creatingLink}
                onClick={() => void copyLink()}
                className="flex h-12 items-center gap-2 rounded-r12 bg-warm px-5 text-base font-bold text-ink hover:bg-accent-tint disabled:opacity-55"
              >
                <Link2 size={20} aria-hidden />
                {t('availability.copyLink')}
              </button>
            </div>
          </div>
          <div className="h-px bg-line" aria-hidden />
        </>
      )}

      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <p className={`text-[18px] leading-normal ${locked || copied ? 'text-ink-muted' : 'text-ink'}`}>{t('availability.publishTitle')}</p>
            <div className="flex items-center gap-2">
              {locked && <Lock size={20} className="text-ink-muted" aria-hidden />}
              <PremiumBadge />
            </div>
          </div>
          <Switch
            size="lg"
            checked={locked || copied ? false : publish}
            disabled={locked}
            disabledReason={copied ? t('availability.copyTooltip') : undefined}
            label={t('availability.publishTitle')}
            onChange={onToggle}
          />
        </div>

        <p className="text-base text-ink-muted">{copied ? t('availability.copyNote') : t('availability.publishHint')}</p>

        {locked && (
          <Button className="self-start" onClick={onRequestPremium}>
            {t('availability.getPremium')}
          </Button>
        )}

        {!locked && !copied && publish && (
          <TagsField
            tone="card"
            label={t('availability.categories')}
            hint={t('availability.categoriesHint')}
            placeholder={t('editor.tagsPlaceholder')}
            value={tags}
            onChange={onTagsChange}
          />
        )}

        {!locked && !copied && publish && (
          <span className={`${chip} self-start`}>
            {!savedPublished
              ? t('availability.pending')
              : rating && rating.count > 0
                ? t('availability.publishedWithRating', {
                    avg: formatNumber(rating.average, i18n.language),
                    ratings: t('community.ratingsCount', { count: rating.count }),
                  })
                : t('availability.published')}
          </span>
        )}

        {savedPublished && recipe && (
          <button
            type="button"
            onClick={() => setAskUnpublish(true)}
            className="flex h-12 items-center self-start rounded-r12 bg-warm px-5 text-base font-bold text-ink hover:bg-accent-tint"
          >
            {t('availability.unpublish')}
          </button>
        )}
      </div>

      {recipe && (
        <UnpublishDialog
          open={askUnpublish}
          onClose={() => setAskUnpublish(false)}
          recipe={recipe}
          rating={rating}
          onDone={() => {
            setAskUnpublish(false);
            onPublishChange(false);
            toast(t('availability.unpublished'));
          }}
        />
      )}
    </section>
  );
}
