import { Monitor, Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { selectUser, useUpdateMeMutation } from '@/entities/session';
import type { Theme } from '@/entities/session';
import { useToast } from '@/shared/ui/Toast';

const THEMES: { value: Theme; icon: typeof Sun }[] = [
  { value: 'light', icon: Sun },
  { value: 'dark', icon: Moon },
  { value: 'system', icon: Monitor },
];

function applyTheme(theme: Theme | undefined) {
  const root = document.documentElement;
  if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
  else delete root.dataset.theme; // "system": the OS preference decides
}

/** Compact light / dark / system switch for the top bar. Applies at once, then saves to the account. */
export function ThemeSwitcher() {
  const { t } = useTranslation();
  const user = useSelector(selectUser);
  const toast = useToast();
  const [updateMe] = useUpdateMeMutation();
  if (!user) return null;

  const choose = async (theme: Theme) => {
    if (theme === user.theme) return;
    applyTheme(theme);
    try {
      await updateMe({ theme }).unwrap();
    } catch {
      applyTheme(user.theme); // keep the screen in step with what is actually saved
      toast(t('errors.UNKNOWN'));
    }
  };

  return (
    <div role="radiogroup" aria-label={t('profile.theme.title')} className="flex h-9 items-center gap-0.5 rounded-[10px] bg-card p-0.5">
      {THEMES.map(({ value, icon: Icon }) => {
        const active = user.theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={t(`profile.theme.${value}`)}
            title={t(`profile.theme.${value}`)}
            onClick={() => void choose(value)}
            className={[
              'flex size-8 items-center justify-center rounded-[8px] text-ink transition-colors',
              active ? 'bg-accent-tint' : 'text-ink-muted hover:text-ink',
            ].join(' ')}
          >
            <Icon size={16} aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
