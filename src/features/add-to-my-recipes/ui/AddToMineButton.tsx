import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useCopyToMineMutation } from '@/entities/community';
import { selectUser } from '@/entities/session';
import { parseApiError } from '@/shared/api/errors';
import { useApiError } from '@/shared/lib/useApiError';
import { useToast } from '@/shared/ui/Toast';

interface AddToMineButtonProps {
  recipeId: string;
  /** Id of the user's copy when the recipe was already added. */
  addedRecipeId: string | null;
  onAdded: (copyId: string) => void;
  /** Adding recipes to your own book is a Premium feature: the owner of the list shows the upgrade dialog. */
  onPremiumRequired: () => void;
  /** `card` is the compact button on a community card, `modal` the wide one in the preview. */
  variant: 'card' | 'modal';
}

export function AddToMineButton({ recipeId, addedRecipeId, onAdded, onPremiumRequired, variant }: AddToMineButtonProps) {
  const { t } = useTranslation();
  const toast = useToast();
  const apiError = useApiError();
  const user = useSelector(selectUser);
  const [copy, { isLoading }] = useCopyToMineMutation();
  const added = addedRecipeId !== null;
  const size = variant === 'card' ? 'h-11 flex-1 text-[14px]' : 'h-12 flex-1 text-base';

  const onClick = async () => {
    if (!user?.isPremium) return onPremiumRequired();
    try {
      const result = await copy(recipeId).unwrap();
      onAdded(result.recipeId);
      toast(t('community.addedToast'));
    } catch (err) {
      // The account may have lost Premium since the profile was loaded.
      if (parseApiError(err).code === 'PREMIUM_REQUIRED') onPremiumRequired();
      else toast(apiError(err));
    }
  };

  const label =
    variant === 'card'
      ? added ? t('community.added') : t('community.addToMine')
      : added ? t('community.addedModal') : t('community.addToMineModal');

  return (
    <button
      type="button"
      disabled={added || isLoading}
      aria-busy={isLoading || undefined}
      onClick={() => void onClick()}
      className={[
        'flex items-center justify-center rounded-r12 px-3 font-bold transition-colors',
        size,
        added ? 'bg-accent-tint text-ink-muted' : 'bg-accent text-ink-onAccent hover:bg-accent-pressed disabled:opacity-55',
      ].join(' ')}
    >
      {label}
    </button>
  );
}
