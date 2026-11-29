import { CakeSlice, Monitor, Moon, Plus, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { selectUser } from '@/entities/session';
import type { Theme } from '@/entities/session';
import { Segmented } from '@/shared/ui/Segmented';
import { SettingsSection } from '@/shared/ui/SettingsSection';
import { useSettingsUpdate } from '../model/useSettingsUpdate';

const THEMES: { value: Theme; icon: typeof Sun }[] = [
  { value: 'light', icon: Sun },
  { value: 'dark', icon: Moon },
  { value: 'system', icon: Monitor },
];

/** The saved theme is applied app-wide by ThemeSync, so the preview below always shows the live look. */
export function ThemeSetting() {
  const { t } = useTranslation();
  const user = useSelector(selectUser);
  const { save, isSaving } = useSettingsUpdate();
  if (!user) return null;

  return (
    <SettingsSection icon={<Sun size={20} aria-hidden />} title={t('profile.theme.title')}>
      <Segmented
        label={t('profile.theme.title')}
        value={user.theme}
        disabled={isSaving}
        options={THEMES.map(({ value, icon: Icon }) => ({
          value,
          label: t(`profile.theme.${value}`),
          icon: <Icon size={16} aria-hidden />,
        }))}
        onChange={(theme) => void save({ theme })}
      />

      <div className="flex flex-col gap-3 rounded-r12 border border-line bg-warm p-4" aria-hidden>
        <div className="flex items-center justify-between">
          <p className="text-[14px] font-extrabold text-ink">{t('profile.theme.previewTitle')}</p>
          <p className="text-[11px] text-ink-muted">{t('profile.theme.previewLabel')}</p>
        </div>
        <div className="flex items-center gap-3 rounded-[10px] bg-card p-2.5">
          <div className="flex h-11 w-10 shrink-0 items-center justify-center rounded-r8 bg-accent-tint text-accent">
            <CakeSlice size={24} />
          </div>
          <div className="min-w-0 flex-1 leading-[1.45]">
            <p className="truncate text-[14px] font-extrabold text-ink">{t('profile.theme.previewRecipe')}</p>
            <p className="truncate text-[11px] text-ink-muted">{t('profile.theme.previewMeta')}</p>
          </div>
          <div className="flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-accent text-ink-onAccent">
            <Plus size={16} />
          </div>
        </div>
      </div>
    </SettingsSection>
  );
}
