import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { useGetSharedRecipeQuery } from '@/entities/recipe';
import { LanguageSelect } from '@/features/switch-language';
import { Logo } from '@/shared/ui/Logo';
import { linkButton } from '@/shared/ui/linkStyles';
import { RecipeView } from '@/widgets/recipe-view';

/** Public, read-only recipe opened from a share link (`/r/:token`). Needs no account. */
export function SharedRecipePage() {
  const { t } = useTranslation();
  const { token = '' } = useParams();
  const { data: recipe, isLoading, isError } = useGetSharedRecipeQuery(token);

  return (
    <div className="mx-auto flex min-h-screen max-w-[1100px] flex-col gap-6 bg-warm p-4 lg:p-8">
      <header className="flex items-center justify-between gap-4">
        <Logo />
        <div className="flex items-center gap-3">
          <LanguageSelect />
          <Link to="/login" className={`${linkButton.primary} hidden sm:inline-flex`}>{t('auth.tabs.login')}</Link>
        </div>
      </header>
      {isLoading && <div className="h-96 animate-pulse rounded-r24 bg-card" aria-hidden />}
      {isError && (
        <div className="rounded-r24 bg-card p-8">
          <h1 className="text-2xl font-extrabold text-ink">{t('share.linkInvalidTitle')}</h1>
          <p className="mt-2 text-base text-ink-muted">{t('share.linkInvalidText')}</p>
        </div>
      )}
      {recipe && <RecipeView recipe={recipe} />}
    </div>
  );
}
