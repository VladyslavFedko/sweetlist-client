import { useTranslation } from 'react-i18next';
import { formatNumber } from '@/shared/lib/format';
import { useUpdateRecipeMutation } from '@/entities/recipe';
import { useApiError } from '@/shared/lib/useApiError';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

interface UnpublishDialogProps {
  open: boolean;
  onClose: () => void;
  recipe: { id: string; title: string };
  rating: { average: number; count: number } | null;
  onDone: () => void;
}

/** "Зняти рецепт з публікації?" — hides the recipe from the community right away. */
export function UnpublishDialog({ open, onClose, recipe, rating, onDone }: UnpublishDialogProps) {
  const { t, i18n } = useTranslation();
  const apiError = useApiError();
  const [updateRecipe, { isLoading, error, reset }] = useUpdateRecipeMutation();

  const close = () => {
    reset();
    onClose();
  };

  return (
    <Modal open={open} onClose={close} title={t('availability.unpublishTitle')} widthClass="max-w-[520px]">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 leading-[1.4]">
          <h2 className="text-2xl font-extrabold text-ink">{t('availability.unpublishTitle')}</h2>
          <p className="text-base text-ink-muted">{t('availability.unpublishText')}</p>
        </div>

        <div className="flex items-start justify-between gap-4 rounded-r12 bg-warm p-4 text-ink">
          <p className="min-w-0 flex-1 break-words text-base">{recipe.title}</p>
          {rating && rating.count > 0 && (
            <p className="shrink-0 text-[13px] font-bold leading-[1.4]">
              {t('availability.ratingSummary', {
                avg: formatNumber(rating.average, i18n.language),
                ratings: t('community.ratingsCount', { count: rating.count }),
              })}
            </p>
          )}
        </div>

        {error && <p role="alert" className="text-[13px] text-danger">{apiError(error)}</p>}

        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={close}>{t('common.cancel')}</Button>
          <Button
            className="flex-1"
            loading={isLoading}
            onClick={async () => {
              try {
                await updateRecipe({ id: recipe.id, body: { isPublished: false } }).unwrap();
                onDone();
              } catch {
                /* shown above */
              }
            }}
          >
            {t('availability.unpublish')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
