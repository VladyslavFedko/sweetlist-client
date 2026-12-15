import { XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useStartCheckout } from '@/entities/session';
import { useApiError } from '@/shared/lib/useApiError';
import { Button } from '@/shared/ui/Button';
import { linkButton } from '@/shared/ui/linkStyles';

/** The user came back from Stripe without paying: nothing was charged. */
export function PaymentCancelPage() {
  const { t } = useTranslation();
  const apiError = useApiError();
  const checkout = useStartCheckout();

  return (
    <div className="mx-auto flex max-w-xl flex-col items-start gap-6 rounded-r24 bg-card p-8 shadow-card">
      <div className="flex size-14 items-center justify-center rounded-full bg-accent-tint text-accent"><XCircle size={28} aria-hidden /></div>
      <h1 className="text-[32px] font-extrabold leading-10 text-ink">{t('payment.cancelTitle')}</h1>
      <p className="text-base text-ink-muted">{t('payment.cancelText')}</p>
      {checkout.error && <p role="alert" className="text-[13px] text-danger">{apiError(checkout.error)}</p>}
      <div className="flex flex-wrap gap-3">
        <Button loading={checkout.isStarting} onClick={() => void checkout.start()}>{t('payment.tryAgain')}</Button>
        <Link to="/profile" className={linkButton.secondary}>{t('payment.toProfile')}</Link>
      </div>
    </div>
  );
}
