import { UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar } from '@/shared/ui/Avatar';
import type { RecipeAuthor } from '../model/types';

interface AuthorBadgeProps {
  /** `null`/missing = the author deleted their account; their recipes remain. */
  author?: RecipeAuthor | null;
  size?: number;
  showUsername?: boolean;
}

/** Avatar + name (+ @username) of a recipe's author, or a neutral "Видалений користувач" placeholder. */
export function AuthorBadge({ author, size = 32, showUsername = true }: AuthorBadgeProps) {
  const { t } = useTranslation();

  if (!author) {
    return (
      <div className="flex min-w-0 items-center gap-2">
        <div
          className="flex shrink-0 items-center justify-center rounded-full bg-warm text-ink-muted"
          style={{ width: size, height: size }}
          aria-hidden
        >
          <UserRound size={Math.round(size * 0.55)} />
        </div>
        <span className="truncate text-[13px] text-ink-muted">{t('recipe.deletedAuthor')}</span>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      <Avatar name={author.name} src={author.avatarUrl} size={size} />
      <div className="min-w-0 text-[13px] leading-[1.4]">
        <p className="truncate text-ink">{author.name}</p>
        {showUsername && <p className="truncate text-ink-muted">@{author.username}</p>}
      </div>
    </div>
  );
}
