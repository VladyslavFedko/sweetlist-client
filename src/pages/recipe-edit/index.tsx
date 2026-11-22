import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useGetRecipeQuery } from '@/entities/recipe';
import { RecipeForm } from '@/features/recipe-form';
import { Button } from '@/shared/ui/Button';

export function RecipeEditPage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const { data: recipe, isLoading, isError, refetch } = useGetRecipeQuery(id);

  if (isLoading) return <div className="h-64 animate-pulse rounded-r24 bg-card" aria-hidden />;
  if (isError || !recipe) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-r24 bg-card p-8">
        <p className="text-base text-ink">{t('recipe.notFound')}</p>
        <Button variant="secondary" onClick={() => void refetch()}>{t('home.retry')}</Button>
      </div>
    );
  }
  if (recipe.access !== 'owner') return <Navigate to={`/recipes/${id}`} replace />;

  return (
    <div className="flex flex-col gap-6">
      <Link to={`/recipes/${id}`} className="inline-flex items-center gap-2 self-start text-base font-bold text-ink-muted hover:text-ink">
        <ArrowLeft size={18} aria-hidden />
        {t('recipe.backToRecipe')}
      </Link>
      <div className="flex flex-col gap-1">
        <h1 className="text-[32px] font-extrabold leading-10 text-ink">{t('editor.editTitle')}</h1>
        <p className="text-base text-ink-muted">{t('editor.editSubtitle')}</p>
      </div>
      {/* key: a different recipe (or a refetch after saving) must not reuse the previous form state */}
      <RecipeForm key={`${recipe.id}-${recipe.updatedAt}`} recipe={recipe} />
    </div>
  );
}
