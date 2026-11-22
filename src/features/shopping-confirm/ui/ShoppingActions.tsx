import { CheckCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useClearListMutation, useConfirmListMutation } from '@/entities/shopping';
import { useApiError } from '@/shared/lib/useApiError';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

/** "Підтвердити" and "Очистити" from the list summary, with their dialogs. */
export function ShoppingActions({ confirmed }: { confirmed: boolean }) {
  const { t } = useTranslation();
  const apiError = useApiError();
  const [confirm, { isLoading: confirming, error: confirmError }] = useConfirmListMutation();
  const [clear, { isLoading: clearing, error: clearError }] = useClearListMutation();
  const [showDone, setShowDone] = useState(false);
  const [askClear, setAskClear] = useState(false);

  const error = confirmError ?? clearError;

  return (
    <div className="flex flex-col gap-3">
      <Button
        fullWidth
        loading={confirming}
        disabled={confirmed}
        onClick={async () => {
          try {
            await confirm().unwrap();
            setShowDone(true);
          } catch {
            /* shown below */
          }
        }}
      >
        <CheckCheck size={18} aria-hidden />
        {confirmed ? t('shopping.confirmed') : t('shopping.confirm')}
      </Button>
      <Button fullWidth variant="secondary" onClick={() => setAskClear(true)}>
        <Trash2 size={18} aria-hidden />
        {t('shopping.clear')}
      </Button>
      {error && (
        <p role="alert" className="text-[13px] text-danger">
          {apiError(error)}
        </p>
      )}

      <Modal open={showDone} onClose={() => setShowDone(false)} title={t('shopping.confirmedTitle')} widthClass="max-w-[440px]">
        <div className="flex flex-col items-start gap-4">
          <div className="flex size-12 items-center justify-center rounded-full bg-accent-tint text-accent">
            <CheckCheck size={24} aria-hidden />
          </div>
          <h2 className="text-2xl font-extrabold text-ink">{t('shopping.confirmedTitle')}</h2>
          <p className="text-base text-ink-muted">{t('shopping.confirmedText')}</p>
          <Button fullWidth onClick={() => setShowDone(false)}>
            {t('shopping.confirmedOk')}
          </Button>
        </div>
      </Modal>

      <Modal open={askClear} onClose={() => setAskClear(false)} title={t('shopping.clearTitle')} widthClass="max-w-[440px]">
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-extrabold text-ink">{t('shopping.clearTitle')}</h2>
          <p className="text-base text-ink-muted">{t('shopping.clearText')}</p>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setAskClear(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              className="flex-1"
              loading={clearing}
              onClick={async () => {
                try {
                  await clear().unwrap();
                  setAskClear(false);
                } catch {
                  /* shown below the buttons */
                }
              }}
            >
              {t('shopping.clear')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
