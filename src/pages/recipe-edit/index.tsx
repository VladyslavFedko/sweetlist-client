import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useParams } from 'react-router-dom';
import { useGetRecipeQuery } from '@/entities/recipe';
import { RecipeForm } from '@/features/recipe-form';
import { UpgradeDialog } from '@/features/upgrade-dialog';
import { Button } from '@/shared/ui/Button';
import { EditorLayout } from '@/widgets/editor-layout';

export function RecipeEditPage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const { data: recipe, isLoading, isError, refetch } = useGetRecipeQuery(id);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  if (recipe && recipe.access !== 'owner') return <Navigate to={`/recipes/${id}`} replace />;

  return (
    <EditorLayout
      breadcrumb={t('editor.breadcrumbEdit')}
      backTo="/recipes"
      backLabel={t('editor.back')}
      title={t('editor.editTitle')}
      subtitle={t('editor.editSubtitle')}
    >
      {isLoading && <div className="h-96 animate-pulse rounded-r24 bg-card" aria-hidden />}

      {(isError || (!isLoading && !recipe)) && (
        <div className="flex flex-col items-start gap-3 rounded-r24 bg-card p-8">
          <p className="text-base text-ink">{t('recipe.notFound')}</p>
          <Button variant="secondary" onClick={() => void refetch()}>{t('home.retry')}</Button>
        </div>
      )}

      {/* The key stays fixed per recipe: publishing or un-publishing refetches the recipe and must not reset unsaved edits. */}
      {recipe && <RecipeForm key={recipe.id} recipe={recipe} onRequestPremium={() => setUpgradeOpen(true)} />}
      <UpgradeDialog open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
    </EditorLayout>
  );
}
