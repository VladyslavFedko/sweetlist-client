import type { ReactNode } from 'react';

interface SettingsSectionProps {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Highlighted (tinted) card, used for Premium. */
  tinted?: boolean;
}

export function SettingsSection({ icon, title, subtitle, children, tinted }: SettingsSectionProps) {
  return (
    <section className={`flex flex-col gap-4 rounded-r16 p-6 ${tinted ? 'bg-accent-tint' : 'bg-card'}`} aria-label={title}>
      <header className="flex items-center gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-accent-tint text-accent">{icon}</div>
        <div className="min-w-0 leading-[1.45]">
          <h2 className="text-[18px] font-extrabold text-ink">{title}</h2>
          {subtitle && <p className="text-[13px] text-ink-muted">{subtitle}</p>}
        </div>
      </header>
      {children}
    </section>
  );
}
