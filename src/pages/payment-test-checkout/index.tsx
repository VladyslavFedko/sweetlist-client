import { FlaskConical } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useActivateTestPremiumMutation } from '@/entities/session';
import { useApiError } from '@/shared/lib/useApiError';
import { Button } from '@/shared/ui/Button';
import { linkButton } from '@/shared/ui/linkStyles';

/**
 * Stand-in for Stripe's payment page while developing: the server sends the user here when it has no Stripe key
 * (and is not in production). "Оплатити (тест)" grants Premium; no card, account or setup is involved.
 */
export function PaymentTestCheckoutPage() {
  const { t } = useTranslation();
  const apiError = useApiError();
  const navigate = useNavigate();
  const [activate, { isLoading, error }] = useActivateTestPremiumMutation();

  return (
    <div className="mx-auto flex max-w-xl flex-col items-start gap-6 rounded-r24 bg-card p-8 shadow-card">
      <div className="flex size-14 items-center justify-center rounded-full bg-accent-tint text-accent">
        <FlaskConical size={28} aria-hidden />
      </div>
      <div className="flex flex-col gap-2">
        <h1 className="text-[32px] font-extrabold leading-10 text-ink">{t('payment.test.title')}</h1>
        <p className="text-base text-ink-muted">{t('payment.test.text')}</p>
      </div>
      <p className="rounded-r12 bg-warm px-4 py-3 text-base text-ink">{t('payment.test.plan')}</p>
      {error && <p role="alert" className="text-[13px] text-danger">{apiError(error)}</p>}
      <div className="flex flex-wrap gap-3">
        <Button
          loading={isLoading}
          onClick={async () => {
            try {
              await activate().unwrap();
              navigate('/payment/success', { replace: true });
            } catch {
              /* shown above */
            }
          }}
        >
          {t('payment.test.pay')}
        </Button>
        <Link to="/payment/cancel" className={linkButton.secondary}>{t('common.cancel')}</Link>
      </div>
    </div>
  );
}
