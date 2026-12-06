import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRateRecipeMutation, useRemoveRatingMutation } from '@/entities/community';
import type { RatingSummary } from '@/entities/community';
import { useApiError } from '@/shared/lib/useApiError';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { StarPicker } from '@/shared/ui/Stars';
import { useToast } from '@/shared/ui/Toast';

const COMMENT_MAX = 300; // backend limit

interface RatingDialogProps {
  open: boolean;
  onClose: () => void;
  recipeId: string;
  recipeTitle: string;
  current: { value: number | null; comment: string | null };
  onSaved: (summary: RatingSummary) => void;
}

export function RatingDialog({ open, onClose, recipeId, recipeTitle, current, onSaved }: RatingDialogProps) {
  const { t } = useTranslation();
  const toast = useToast();
  const apiError = useApiError();
  const [value, setValue] = useState(current.value ?? 0);
  const [comment, setComment] = useState(current.comment ?? '');
  const [rate, { isLoading: saving, error: rateError }] = useRateRecipeMutation();
  const [remove, { isLoading: removing, error: removeError }] = useRemoveRatingMutation();

  const error = rateError ?? removeError;

  return (
    <Modal open={open} onClose={onClose} title={t('community.rateTitle')} widthClass="max-w-[480px]" hideClose>
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!value) return;
          try {
            const summary = await rate({ id: recipeId, value, comment: comment.trim() || null }).unwrap();
            onSaved(summary);
            toast(t('community.thanks'));
            onClose();
          } catch {
            /* shown below */
          }
        }}
      >
        <div className="flex flex-col gap-1 leading-[1.4]">
          <h2 className="text-2xl font-extrabold text-ink">{t('community.rateTitle')}</h2>
          <p className="text-base text-ink-muted">{t('community.rateSubtitle', { title: recipeTitle })}</p>
        </div>

        <StarPicker value={value} onChange={setValue} labelKey="community.starLabel" />
        <p className="text-base text-ink" aria-live="polite">
          {value ? t('community.yourRating', { n: value }) : t('community.pickStar')}
        </p>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="rating-comment" className="text-[13px] font-bold text-ink">{t('community.commentLabel')}</label>
          <textarea
            id="rating-comment"
            value={comment}
            maxLength={COMMENT_MAX}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            className="min-h-[100px] w-full resize-y rounded-r12 border border-line bg-card px-3 py-3 text-base text-ink outline-none focus:border-accent"
          />
          <p className="flex justify-between text-[13px] text-ink-muted">
            <span>{t('community.commentHint')}</span>
            <span>{comment.length} / {COMMENT_MAX}</span>
          </p>
        </div>

        {error && <p role="alert" className="text-[13px] text-danger">{apiError(error)}</p>}

        <div className="flex gap-3">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>{t('common.cancel')}</Button>
          <Button type="submit" className="flex-1" loading={saving} disabled={!value}>{t('community.submit')}</Button>
        </div>

        {current.value !== null && (
          <button
            type="button"
            disabled={removing}
            onClick={async () => {
              try {
                onSaved(await remove(recipeId).unwrap());
                toast(t('community.removed'));
                onClose();
              } catch {
                /* shown above */
              }
            }}
            className="self-center text-[13px] font-bold text-ink-muted hover:text-ink hover:underline disabled:opacity-55"
          >
            {t('community.removeRating')}
          </button>
        )}
      </form>
    </Modal>
  );
}
