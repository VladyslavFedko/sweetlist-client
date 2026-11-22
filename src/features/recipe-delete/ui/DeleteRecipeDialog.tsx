import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDeleteRecipeMutation } from '@/entities/recipe';
import { useApiError } from '@/shared/lib/useApiError';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

interface DeleteRecipeDialogProps {
  open: boolean;
  onClose: () => void;
  recipe: { id: string; title: string };
  onDeleted: () => void;
}

export function DeleteRecipeDialog({ open, onClose, recipe, onDeleted }: DeleteRecipeDialogProps) {
  const { t } = useTranslation();
  const apiError = useApiError();
  const [deleteRecipe, { isLoading, error, reset }] = useDeleteRecipeMutation();

  const close = () => {
    reset();
    onClose();
  };

  return (
    <Modal open={open} onClose={close} title={t('deleteRecipe.title')} widthClass="max-w-[460px]">
      <div className="flex flex-col gap-4">
        <div className="flex size-12 items-center justify-center rounded-full bg-accent-tint text-danger">
          <Trash2 size={24} aria-hidden />
        </div>
        <h2 className="text-2xl font-extrabold text-ink">{t('deleteRecipe.title')}</h2>
        <p className="text-base text-ink-muted">{t('deleteRecipe.text', { title: recipe.title })}</p>
        {error && <p role="alert" className="text-[13px] text-danger">{apiError(error)}</p>}
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={close}>
            {t('common.cancel')}
          </Button>
          <Button
            className="flex-1"
            loading={isLoading}
            onClick={async () => {
              try {
                await deleteRecipe(recipe.id).unwrap();
                onDeleted();
              } catch {
                /* shown above */
              }
            }}
          >
            {t('deleteRecipe.confirm')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
