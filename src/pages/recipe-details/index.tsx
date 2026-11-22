import { ArrowLeft, LogOut, Pencil, Share2, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useGetRecipeQuery, useLeaveShareMutation } from '@/entities/recipe';
import { DeleteRecipeDialog } from '@/features/recipe-delete';
import { ShareRecipeDialog } from '@/features/recipe-share';
import { ShoppingToggleButton, useShoppingMembership } from '@/features/shopping-toggle';
import { Button } from '@/shared/ui/Button';
import { useToast } from '@/shared/ui/Toast';
import { linkButton } from '@/shared/ui/linkStyles';
import { RecipeView } from '@/widgets/recipe-view';

export function RecipeDetailsPage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { data: recipe, isLoading, isError, refetch } = useGetRecipeQuery(id);
  const [leave, { isLoading: leaving }] = useLeaveShareMutation();
  const inList = useShoppingMembership();
  const [sharing, setSharing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if ((location.state as { photoFailed?: boolean } | null)?.photoFailed) toast(t('editor.photoFailed'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isLoading) return <div className="h-96 animate-pulse rounded-r24 bg-card" aria-hidden />;
  if (isError || !recipe) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-r24 bg-card p-8">
        <p className="text-base text-ink">{t('recipe.notFound')}</p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => void refetch()}>{t('home.retry')}</Button>
          <Link to="/recipes" className={linkButton.secondary}>{t('recipe.back')}</Link>
        </div>
      </div>
    );
  }

  const owner = recipe.access === 'owner';

  const toolbar = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link to="/recipes" className="inline-flex items-center gap-2 text-base font-bold text-ink-muted hover:text-ink">
        <ArrowLeft size={18} aria-hidden />
        {t('recipe.back')}
      </Link>
      <div className="flex flex-wrap items-center gap-2">
        <ShoppingToggleButton recipeId={recipe.id} inList={inList.has(recipe.id)} />
        {owner && (
          <>
            <Link to={`/recipes/${recipe.id}/edit`} className={linkButton.secondary}>
              <Pencil size={18} aria-hidden />
              {t('recipe.edit')}
            </Link>
            <Button variant="secondary" onClick={() => setSharing(true)}>
              <Share2 size={18} aria-hidden />
              {t('recipe.share')}
            </Button>
            <Button variant="secondary" onClick={() => setDeleting(true)} aria-label={t('recipe.delete')}>
              <Trash2 size={18} aria-hidden />
              <span className="hidden sm:inline">{t('recipe.delete')}</span>
            </Button>
          </>
        )}
        {recipe.access === 'shared' && (
          <Button
            variant="secondary"
            loading={leaving}
            onClick={async () => {
              try {
                await leave(recipe.id).unwrap();
                navigate('/recipes?scope=received', { replace: true });
              } catch {
                toast(t('errors.UNKNOWN'));
              }
            }}
          >
            <LogOut size={18} aria-hidden />
            {t('recipe.leave')}
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <>
      <RecipeView recipe={recipe} toolbar={toolbar} />
      {owner && (
        <>
          <ShareRecipeDialog open={sharing} onClose={() => setSharing(false)} recipeId={recipe.id} shareToken={recipe.shareToken} />
          <DeleteRecipeDialog
            open={deleting}
            onClose={() => setDeleting(false)}
            recipe={recipe}
            onDeleted={() => {
              toast(t('deleteRecipe.deleted'));
              navigate('/recipes', { replace: true });
            }}
          />
        </>
      )}
    </>
  );
}
