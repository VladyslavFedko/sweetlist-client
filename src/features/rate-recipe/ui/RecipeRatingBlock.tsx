import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { RatingSummary } from '@/entities/community';
import { formatNumber } from '@/shared/lib/format';
import { Button } from '@/shared/ui/Button';
import { StarBar } from '@/shared/ui/Stars';
import { RatingDialog } from './RatingDialog';

interface RecipeRatingBlockProps {
  recipeId: string;
  recipeTitle: string;
  summary: RatingSummary;
  onChange: (summary: RatingSummary) => void;
}

/** "4.8 ★★★★★ · 124 оцінки" with the call to rate (or to change your rating). */
export function RecipeRatingBlock({ recipeId, recipeTitle, summary, onChange }: RecipeRatingBlockProps) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const rated = summary.myRating !== null;

  return (
    <section aria-label={t('community.ratingSection')} className="flex flex-col gap-3 rounded-r16 bg-warm p-5">
      <div className="flex flex-wrap items-center gap-3">
        {summary.ratingCount > 0 ? (
          <>
            <span className="text-[24px] font-extrabold text-ink">{formatNumber(summary.ratingAverage, i18n.language)}</span>
            <StarBar value={summary.ratingAverage} className="text-[22px]" />
            <span className="text-base text-ink-muted">· {t('community.ratingsCount', { count: summary.ratingCount })}</span>
          </>
        ) : (
          <span className="text-base text-ink-muted">{t('community.noRatings')}</span>
        )}
      </div>

      {rated ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-base text-ink">{t('community.yourRating', { n: summary.myRating })}</p>
          <Button variant="secondary" className="bg-card" onClick={() => setOpen(true)}>{t('community.changeRating')}</Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-base text-ink-muted">{t('community.ratePrompt')}</p>
          <Button onClick={() => setOpen(true)}>{t('community.rate')}</Button>
        </div>
      )}

      {/* key: re-seed the form whenever it is reopened with a different current rating */}
      <RatingDialog
        key={`${open}-${summary.myRating}`}
        open={open}
        onClose={() => setOpen(false)}
        recipeId={recipeId}
        recipeTitle={recipeTitle}
        current={{ value: summary.myRating, comment: summary.myComment }}
        onSaved={onChange}
      />
    </section>
  );
}
