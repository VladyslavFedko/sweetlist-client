import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '@/shared/ui/Logo';
import { linkButton } from '@/shared/ui/linkStyles';

interface EditorLayoutProps {
  /** "Мої рецепти / Редагування" */
  breadcrumb: string;
  backTo: string;
  backLabel: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

/** Focused editor frame from the design: logo, breadcrumb and a way back — no sidebar. */
export function EditorLayout({ breadcrumb, backTo, backLabel, title, subtitle, children }: EditorLayoutProps) {
  return (
    <div className="min-h-screen bg-warm">
      <header className="flex h-24 items-center justify-between gap-4 bg-card px-4 sm:px-8 lg:px-12">
        <Logo />
        <p className="hidden text-base text-ink-muted md:block">{breadcrumb}</p>
        <Link to={backTo} className={linkButton.secondary}>
          {backLabel}
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-[1152px] flex-col gap-6 px-4 pb-6 pt-8 sm:px-8 lg:px-0">
        <div className="flex flex-col gap-2">
          <h1 className="text-[32px] font-extrabold leading-10 text-ink">{title}</h1>
          <p className="text-base text-ink-muted">{subtitle}</p>
        </div>
        {children}
      </main>
    </div>
  );
}
