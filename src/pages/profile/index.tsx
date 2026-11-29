import { useTranslation } from 'react-i18next';
import { ProfileSettings } from '@/widgets/profile-settings';

export function ProfilePage() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 leading-[1.45]">
        <h1 className="text-[32px] font-extrabold text-ink">{t('profile.title')}</h1>
        <p className="text-[15px] text-ink-muted">{t('profile.subtitle')}</p>
      </div>
      <ProfileSettings />
    </div>
  );
}
