import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { RecipeForm } from '@/features/recipe-form';

export function RecipeCreatePage() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-6">
      <Link to="/recipes" className="inline-flex items-center gap-2 self-start text-base font-bold text-ink-muted hover:text-ink">
        <ArrowLeft size={18} aria-hidden />
        {t('recipe.back')}
      </Link>
      <div className="flex flex-col gap-1">
        <h1 className="text-[32px] font-extrabold leading-10 text-ink">{t('editor.createTitle')}</h1>
        <p className="text-base text-ink-muted">{t('editor.createSubtitle')}</p>
      </div>
      <RecipeForm />
    </div>
  );
}
