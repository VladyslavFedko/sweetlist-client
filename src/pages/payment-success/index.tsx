import { CheckCircle2, Clock } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { selectUser, useLazyGetMeQuery, useSyncCheckoutSessionMutation } from '@/entities/session';
import { Button } from '@/shared/ui/Button';
import { linkButton } from '@/shared/ui/linkStyles';

type Status = 'checking' | 'done' | 'pending';

const POLL_ATTEMPTS = 10;
const POLL_MS = 2000;

/**
 * Stripe sends the user here after paying. The page first asks the backend to confirm the checkout session
 * (instant, no webhook needed), then polls the account until Premium shows up, so the UI refreshes by itself.
 */
export function PaymentSuccessPage() {
  const { t, i18n } = useTranslation();
  const [params] = useSearchParams();
  const sessionId = params.get('session_id');
  const user = useSelector(selectUser);
  const [syncSession] = useSyncCheckoutSessionMutation();
  const [loadMe] = useLazyGetMeQuery();
  const [status, setStatus] = useState<Status>('checking');
  const [attempt, setAttempt] = useState(0);

  const confirm = useCallback(
    async (isCancelled: () => boolean) => {
      setStatus('checking');
      try {
        if (sessionId) {
          const account = await syncSession(sessionId).unwrap();
          if (account.isPremium) return setStatus('done');
        }
      } catch {
        /* not fatal: the webhook may still deliver Premium, so keep polling below */
      }
      for (let i = 0; i < POLL_ATTEMPTS && !isCancelled(); i++) {
        const me = await loadMe(undefined, false).unwrap().catch(() => null);
        if (me?.isPremium) return setStatus('done');
        await new Promise((resolve) => setTimeout(resolve, POLL_MS));
      }
      if (!isCancelled()) setStatus('pending');
    },
    [sessionId, syncSession, loadMe],
  );

  useEffect(() => {
    let cancelled = false;
    void confirm(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [confirm, attempt]);

  const until = user?.premiumUntil
    ? new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(user.premiumUntil))
    : '';

  return (
    <div className="mx-auto flex max-w-xl flex-col items-start gap-6 rounded-r24 bg-card p-8 shadow-card" role="status" aria-live="polite">
      {status === 'checking' && (
        <>
          <div className="size-10 animate-spin rounded-full border-4 border-accent-tint border-t-accent" aria-hidden />
          <h1 className="text-[32px] font-extrabold leading-10 text-ink">{t('payment.checking')}</h1>
          <p className="text-base text-ink-muted">{t('payment.checkingText')}</p>
        </>
      )}

      {status === 'done' && (
        <>
          <div className="flex size-14 items-center justify-center rounded-full bg-accent-tint text-accent"><CheckCircle2 size={28} aria-hidden /></div>
          <h1 className="text-[32px] font-extrabold leading-10 text-ink">{t('payment.doneTitle')}</h1>
          <p className="text-base text-ink-muted">{t('payment.doneText', { date: until })}</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/community" className={linkButton.primary}>{t('payment.toCommunity')}</Link>
            <Link to="/profile" className={linkButton.secondary}>{t('payment.toProfile')}</Link>
          </div>
        </>
      )}

      {status === 'pending' && (
        <>
          <div className="flex size-14 items-center justify-center rounded-full bg-accent-tint text-accent"><Clock size={28} aria-hidden /></div>
          <h1 className="text-[32px] font-extrabold leading-10 text-ink">{t('payment.pendingTitle')}</h1>
          <p className="text-base text-ink-muted">{t('payment.pendingText')}</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setAttempt((n) => n + 1)}>{t('payment.checkAgain')}</Button>
            <Link to="/profile" className={linkButton.secondary}>{t('payment.toProfile')}</Link>
          </div>
        </>
      )}
    </div>
  );
}
