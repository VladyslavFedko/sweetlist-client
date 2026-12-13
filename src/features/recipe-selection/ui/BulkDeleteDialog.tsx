import { useTranslation } from 'react-i18next';
import { useBulkDeleteRecipesMutation } from '@/entities/recipe';
import { useApiError } from '@/shared/lib/useApiError';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

interface BulkDeleteDialogProps {
  open: boolean;
  onClose: () => void;
  scope: 'mine' | 'received';
  ids: string[];
  /** `affected` is what the server actually deleted / removed. */
  onDone: (ids: string[], affected: number) => void;
}

/**
 * Confirmation for the multi-select action. "Мої" deletes the user's own recipes for good;
 * "Отримані" only removes them from the user's list, the authors' originals stay.
 */
export function BulkDeleteDialog({ open, onClose, scope, ids, onDone }: BulkDeleteDialogProps) {
  const { t } = useTranslation();
  const apiError = useApiError();
  const [bulkDelete, { isLoading, error, reset }] = useBulkDeleteRecipesMutation();
  const count = ids.length;

  const close = () => {
    reset();
    onClose();
  };

  return (
    <Modal open={open} onClose={close} title={t(`recipes.bulk.${scope}Title`, { count })} widthClass="max-w-[480px]">
      <div className="flex flex-col gap-4">
        <h2 className="text-2xl font-extrabold text-ink">{t(`recipes.bulk.${scope}Title`, { count })}</h2>
        <p className="text-base text-ink-muted">{t(`recipes.bulk.${scope}Text`)}</p>
        {error && <p role="alert" className="text-[13px] text-danger">{apiError(error)}</p>}
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={close}>{t('common.cancel')}</Button>
          <Button
            className="flex-1"
            loading={isLoading}
            onClick={async () => {
              try {
                const result = await bulkDelete({ scope, ids }).unwrap();
                reset();
                onDone(ids, result.affected);
              } catch {
                /* shown above; the selection is kept so the user can retry */
              }
            }}
          >
            {t(`recipes.bulk.${scope}Confirm`)}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
