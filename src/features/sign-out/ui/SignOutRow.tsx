import { ChevronRight, LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { logout } from '@/entities/session';
import { baseApi } from '@/shared/api/baseApi';
import { useAppDispatch } from '@/shared/lib/redux';

/** Full-width "Вийти з акаунта" row from the settings page. */
export function SignOutRow() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  return (
    <button
      type="button"
      onClick={() => {
        dispatch(logout());
        dispatch(baseApi.util.resetApiState());
      }}
      className="flex h-16 w-full items-center gap-3 rounded-r16 bg-card px-6 text-left hover:bg-accent-tint"
    >
      <LogOut size={20} className="shrink-0 text-danger" aria-hidden />
      <span className="flex-1 text-[14px] font-bold text-danger">{t('profile.signOut')}</span>
      <ChevronRight size={18} className="shrink-0 text-ink-muted" aria-hidden />
    </button>
  );
}
