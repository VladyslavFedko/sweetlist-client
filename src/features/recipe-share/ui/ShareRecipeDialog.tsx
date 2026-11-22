import { Copy, Link2, UserPlus, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useCreateShareLinkMutation,
  useListSharesQuery,
  useRevokeShareLinkMutation,
  useRevokeShareMutation,
  useShareRecipeMutation,
} from '@/entities/recipe';
import { parseApiError } from '@/shared/api/errors';
import { Avatar } from '@/shared/ui/Avatar';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';
import { useToast } from '@/shared/ui/Toast';

interface ShareRecipeDialogProps {
  open: boolean;
  onClose: () => void;
  recipeId: string;
  shareToken: string | null | undefined;
}

export function ShareRecipeDialog({ open, onClose, recipeId, shareToken }: ShareRecipeDialogProps) {
  const { t } = useTranslation();
  const toast = useToast();
  const [identifier, setIdentifier] = useState('');
  const [shareError, setShareError] = useState<string | null>(null);

  const { data: shares = [] } = useListSharesQuery(recipeId, { skip: !open });
  const [createLink, { isLoading: creating }] = useCreateShareLinkMutation();
  const [revokeLink, { isLoading: revoking }] = useRevokeShareLinkMutation();
  const [share, { isLoading: sharing }] = useShareRecipeMutation();
  const [revokeShare] = useRevokeShareMutation();

  // The backend builds the link from its WEB_URL; fall back to this origin if only the token is known.
  const url = shareToken ? `${window.location.origin}/r/${shareToken}` : null;

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(t('share.copied'));
    } catch {
      toast(t('share.copyFailed'));
    }
  };

  const onShare = async (e: FormEvent) => {
    e.preventDefault();
    const value = identifier.trim();
    if (value.length < 2) return;
    setShareError(null);
    try {
      await share({ id: recipeId, identifier: value }).unwrap();
      setIdentifier('');
      toast(t('share.shared'));
    } catch (err) {
      const { code, status } = parseApiError(err);
      setShareError(status === 404 ? t('share.userNotFound') : t([`errors.${code}`, 'errors.UNKNOWN']));
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={t('share.title')} widthClass="max-w-[560px]">
      <div className="flex flex-col gap-6">
        <div>
          <h2 className="text-2xl font-extrabold text-ink">{t('share.title')}</h2>
          <p className="text-base text-ink-muted">{t('share.subtitle')}</p>
        </div>

        <section className="flex flex-col gap-2" aria-labelledby="share-link">
          <h3 id="share-link" className="text-[13px] font-bold text-ink">{t('share.linkLabel')}</h3>
          {url ? (
            <>
              <div className="flex gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-r12 bg-warm px-4 py-3 text-base text-ink">
                  <Link2 size={18} className="shrink-0 text-ink-muted" aria-hidden />
                  <span className="truncate">{url}</span>
                </div>
                <Button type="button" variant="secondary" onClick={() => void copy(url)}>
                  <Copy size={18} aria-hidden />
                  {t('share.copy')}
                </Button>
              </div>
              <button
                type="button"
                disabled={revoking}
                onClick={() => void revokeLink(recipeId)}
                className="self-start text-[13px] font-bold text-ink-muted hover:text-ink hover:underline"
              >
                {t('share.disableLink')}
              </button>
            </>
          ) : (
            <Button type="button" variant="secondary" loading={creating} onClick={() => void createLink(recipeId)} className="self-start">
              <Link2 size={18} aria-hidden />
              {t('share.createLink')}
            </Button>
          )}
          <p className="text-[13px] text-ink-muted">{t('share.linkHint')}</p>
        </section>

        <form onSubmit={onShare} className="flex flex-col gap-2" noValidate>
          <label htmlFor="share-identifier" className="text-[13px] font-bold text-ink">{t('share.personLabel')}</label>
          <div className="flex gap-2">
            <input
              id="share-identifier"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={t('share.personPlaceholder')}
              autoComplete="off"
              maxLength={255}
              aria-invalid={!!shareError}
              className="min-w-0 flex-1 rounded-r12 bg-warm px-4 py-3 text-base text-ink outline-none placeholder:text-ink-muted focus:ring-2 focus:ring-accent"
            />
            <Button type="submit" loading={sharing} disabled={identifier.trim().length < 2}>
              <UserPlus size={18} aria-hidden />
              {t('share.grant')}
            </Button>
          </div>
          {shareError && <p role="alert" className="text-[13px] text-danger">{shareError}</p>}
        </form>

        {shares.length > 0 && (
          <section aria-labelledby="share-people" className="flex flex-col gap-2">
            <h3 id="share-people" className="text-[13px] font-bold text-ink">{t('share.people')}</h3>
            <ul className="flex flex-col gap-2">
              {shares.map((s) => (
                <li key={s.id} className="flex items-center gap-3 rounded-r12 bg-warm px-3 py-2">
                  <Avatar name={s.sharedWith.name} src={s.sharedWith.avatarUrl} size={36} />
                  <div className="min-w-0 flex-1 text-[13px] leading-[1.4]">
                    <p className="truncate font-bold text-ink">{s.sharedWith.name}</p>
                    <p className="truncate text-ink-muted">@{s.sharedWith.username}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={t('share.revoke', { name: s.sharedWith.name })}
                    onClick={() => void revokeShare({ id: recipeId, userId: s.sharedWithUserId })}
                    className="rounded-r8 p-2 text-ink-muted hover:bg-card hover:text-ink"
                  >
                    <X size={16} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Modal>
  );
}
