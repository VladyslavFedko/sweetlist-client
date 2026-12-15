import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout, selectUser, useDeleteAccountMutation } from '@/entities/session';
import { baseApi } from '@/shared/api/baseApi';
import { parseApiError } from '@/shared/api/errors';
import { useAppDispatch } from '@/shared/lib/redux';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { SettingsSection } from '@/shared/ui/SettingsSection';
import { TextField } from '@/shared/ui/TextField';
import { useToast } from '@/shared/ui/Toast';

/** "Видалення акаунта": confirmed with the password. The user's recipes are kept by the backend. */
export function DeleteAccountCard() {
  const { t } = useTranslation();
  const user = useSelector(selectUser);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const [deleteAccount, { isLoading }] = useDeleteAccountMutation();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  if (!user) return null;

  const close = () => {
    setOpen(false);
    setPassword('');
    setError(null);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setError(null);
    try {
      await deleteAccount({ password }).unwrap();
      // The account no longer exists: drop the session and everything cached for it, then leave.
      dispatch(logout());
      dispatch(baseApi.util.resetApiState());
      navigate('/login', { replace: true });
      toast(t('profile.delete.deleted'));
    } catch (err) {
      const { code } = parseApiError(err);
      setError(code === 'INVALID_PASSWORD' ? t('profile.delete.wrongPassword') : t([`errors.${code}`, 'errors.UNKNOWN']));
    }
  };

  return (
    <SettingsSection icon={<Trash2 size={20} aria-hidden />} title={t('profile.delete.title')}>
      <p className="text-[14px] leading-[1.45] text-ink-muted">{t('profile.delete.text')}</p>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-12 w-full items-center justify-center rounded-r12 bg-warm px-5 text-base font-bold text-danger transition-colors hover:bg-accent-tint"
      >
        {t('profile.delete.button')}
      </button>

      <Modal open={open} onClose={close} title={t('profile.delete.dialogTitle')} widthClass="max-w-[460px]">
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <h2 className="text-2xl font-extrabold text-ink">{t('profile.delete.dialogTitle')}</h2>
          <p className="text-base text-ink-muted">{t('profile.delete.text')}</p>
          {user.isPremium && (
            <p className="rounded-r12 bg-accent-tint px-4 py-3 text-[13px] text-ink">{t('profile.delete.subscriptionNote')}</p>
          )}
          <TextField
            label={t('profile.delete.passwordLabel')}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error ?? undefined}
          />
          <div className="flex gap-3">
            <Button type="button" variant="secondary" className="flex-1" onClick={close}>{t('common.cancel')}</Button>
            <Button type="submit" className="flex-1" loading={isLoading} disabled={!password}>{t('profile.delete.confirm')}</Button>
          </div>
        </form>
      </Modal>
    </SettingsSection>
  );
}
