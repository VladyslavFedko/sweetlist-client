import { Sparkles, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useStartCheckout } from '@/entities/session';
import { useApiError } from '@/shared/lib/useApiError';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

interface UpgradeDialogProps {
  open: boolean;
  onClose: () => void;
}

/** "Відкрийте більше з преміум": "Оформити преміум" sends the user to the Stripe payment page. */
export function UpgradeDialog({ open, onClose }: UpgradeDialogProps) {
  const { t } = useTranslation();
  const apiError = useApiError();
  const checkout = useStartCheckout();

  const close = () => {
    checkout.reset();
    onClose();
  };

  return (
    <Modal open={open} onClose={close} title={t('community.upgrade.title')} widthClass="max-w-[520px]" hideClose>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-accent-tint px-3 text-[13px] font-extrabold text-ink">
            <Sparkles size={14} className="text-accent" aria-hidden />
            {t('community.upgrade.badge')}
          </span>
          <button type="button" onClick={close} aria-label={t('common.close')} className="rounded-r8 p-2 text-ink-muted hover:bg-warm hover:text-ink">
            <X size={20} aria-hidden />
          </button>
        </div>

        <div className="flex flex-col gap-2 leading-[1.4]">
          <h2 className="text-2xl font-extrabold text-ink">{t('community.upgrade.title')}</h2>
          <p className="text-base text-ink-muted">{t('community.upgrade.subtitle')}</p>
        </div>

        <ul className="flex flex-col gap-1 rounded-r12 bg-warm p-4 text-base text-ink">
          <li>✓&nbsp; {t('community.upgrade.benefit1')}</li>
          <li>✓&nbsp; {t('community.upgrade.benefit2')}</li>
        </ul>

        {checkout.error && <p role="alert" className="text-[13px] text-danger">{apiError(checkout.error)}</p>}

        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={close}>{t('community.upgrade.later')}</Button>
          <Button className="flex-1" loading={checkout.isStarting} onClick={() => void checkout.start()}>
            {t('community.upgrade.activate')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
