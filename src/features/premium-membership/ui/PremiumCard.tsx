import { Check, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import {
  selectUser,
  useCancelSubscriptionMutation,
  useResumeSubscriptionMutation,
  useStartCheckout,
} from '@/entities/session';
import { useApiError } from '@/shared/lib/useApiError';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { SettingsSection } from '@/shared/ui/SettingsSection';
import { useToast } from '@/shared/ui/Toast';

/** Premium plan card: buy (Stripe Checkout), see the paid period, stop or resume renewal. */
export function PremiumCard() {
  const { t, i18n } = useTranslation();
  const user = useSelector(selectUser);
  const toast = useToast();
  const apiError = useApiError();
  const checkout = useStartCheckout();
  const [cancel, { isLoading: cancelling, error: cancelError, reset }] = useCancelSubscriptionMutation();
  const [resume, { isLoading: resuming }] = useResumeSubscriptionMutation();
  const [askCancel, setAskCancel] = useState(false);
  if (!user) return null;

  const until = user.premiumUntil
    ? new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(user.premiumUntil))
    : null;

  const closeDialog = () => {
    reset();
    setAskCancel(false);
  };

  return (
    <SettingsSection
      tinted
      icon={<Sparkles size={20} aria-hidden />}
      title={t('profile.premium.title')}
      subtitle={t('profile.premium.subtitle')}
    >
      <ul className="flex flex-col gap-2.5">
        {(['benefitPublish', 'benefitCatalog'] as const).map((key) => (
          <li key={key} className="flex items-start gap-2 text-[14px] leading-[1.45] text-ink">
            <Check size={17} className="mt-0.5 shrink-0 text-accent" aria-hidden />
            {t(`profile.premium.${key}`)}
          </li>
        ))}
      </ul>

      {user.isPremium ? (
        <>
          {until && (
            <p className="text-[13px] font-bold text-ink">
              {user.premiumCancelAtPeriodEnd
                ? t('profile.premium.endsOn', { date: until })
                : t('profile.premium.active', { date: until })}
            </p>
          )}
          {!user.premiumCancelAtPeriodEnd && <p className="text-[13px] text-ink-muted">{t('profile.premium.renews')}</p>}

          {user.premiumCancelAtPeriodEnd ? (
            <Button
              fullWidth
              loading={resuming}
              onClick={async () => {
                try {
                  await resume().unwrap();
                  toast(t('profile.premium.resumed'));
                } catch (err) {
                  toast(apiError(err));
                }
              }}
            >
              {t('profile.premium.resume')}
            </Button>
          ) : (
            <Button variant="secondary" fullWidth onClick={() => setAskCancel(true)}>
              {t('profile.premium.cancel')}
            </Button>
          )}
        </>
      ) : (
        <>
          <Button fullWidth loading={checkout.isStarting} onClick={() => void checkout.start()}>
            {t('profile.premium.activate')}
          </Button>
          {checkout.error && <p role="alert" className="text-[13px] text-danger">{apiError(checkout.error)}</p>}
        </>
      )}

      <Modal open={askCancel} onClose={closeDialog} title={t('profile.premium.cancelTitle')} widthClass="max-w-[440px]">
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-extrabold text-ink">{t('profile.premium.cancelTitle')}</h2>
          <p className="text-base text-ink-muted">{t('profile.premium.cancelText')}</p>
          {cancelError && <p role="alert" className="text-[13px] text-danger">{apiError(cancelError)}</p>}
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={closeDialog}>
              {t('profile.premium.keep')}
            </Button>
            <Button
              className="flex-1"
              loading={cancelling}
              onClick={async () => {
                try {
                  await cancel().unwrap();
                  closeDialog();
                  toast(t('profile.premium.cancelled'));
                } catch {
                  /* shown in the dialog */
                }
              }}
            >
              {t('profile.premium.cancel')}
            </Button>
          </div>
        </div>
      </Modal>
    </SettingsSection>
  );
}
