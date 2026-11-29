import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '@/shared/config/i18n';
import type { Language } from '@/shared/config/i18n';
import { Segmented } from '@/shared/ui/Segmented';
import { SettingsSection } from '@/shared/ui/SettingsSection';
import { useSettingsUpdate } from '../model/useSettingsUpdate';

export function LanguageSetting() {
  const { t, i18n } = useTranslation();
  const { save, isSaving } = useSettingsUpdate();
  const current = (i18n.resolvedLanguage === 'en' ? 'en' : 'uk') as Language;

  return (
    <SettingsSection icon={<Globe size={20} aria-hidden />} title={t('profile.language.title')}>
      <Segmented
        label={t('profile.language.title')}
        value={current}
        disabled={isSaving}
        options={LANGUAGES.map((lng) => ({ value: lng, label: t(`lang.${lng}`) }))}
        onChange={(lng) => {
          void i18n.changeLanguage(lng);
          void save({ language: lng });
        }}
      />
    </SettingsSection>
  );
}
