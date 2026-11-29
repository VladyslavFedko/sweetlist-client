import { Cloud } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { selectUser } from '@/entities/session';
import { SettingsSection } from '@/shared/ui/SettingsSection';
import { Switch } from '@/shared/ui/Switch';
import { useSettingsUpdate } from '../model/useSettingsUpdate';

function formatWhen(iso: string, locale: string, today: string): string {
  const date = new Date(iso);
  const time = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(date);
  if (date.toDateString() === new Date().toDateString()) return `${today}, ${time}`;
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' }).format(date);
  return `${day}, ${time}`;
}

export function StorageSetting() {
  const { t, i18n } = useTranslation();
  const user = useSelector(selectUser);
  const { save, isSaving } = useSettingsUpdate();
  if (!user) return null;

  const on = user.cloudSyncEnabled;

  return (
    <SettingsSection icon={<Cloud size={20} aria-hidden />} title={t('profile.storage.title')}>
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1 leading-[1.45]">
          <p className="text-[15px] font-bold text-ink">{t('profile.storage.sync')}</p>
          <p className="text-[12px] text-ink-muted">{on ? t('profile.storage.on') : t('profile.storage.off')}</p>
        </div>
        <Switch
          checked={on}
          disabled={isSaving}
          label={t('profile.storage.sync')}
          onChange={(cloudSyncEnabled) => void save({ cloudSyncEnabled })}
        />
      </div>
      <div className="flex flex-col gap-1.5 text-[12px] leading-[1.45] text-ink-muted">
        <p className="flex items-center gap-1.5">
          <Cloud size={14} aria-hidden />
          {user.lastSyncedAt
            ? t('profile.storage.lastSync', { when: formatWhen(user.lastSyncedAt, i18n.language, t('profile.today')) })
            : t('profile.storage.never')}
        </p>
        <p>{t('profile.storage.hint')}</p>
      </div>
    </SettingsSection>
  );
}
