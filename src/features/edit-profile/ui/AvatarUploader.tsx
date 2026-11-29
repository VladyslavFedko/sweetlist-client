import { Camera } from 'lucide-react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { selectUser, useDeleteAvatarMutation, useUploadAvatarMutation } from '@/entities/session';
import { assetUrl } from '@/shared/config/env';
import { useApiError } from '@/shared/lib/useApiError';
import { useToast } from '@/shared/ui/Toast';

const MAX_BYTES = 5 * 1024 * 1024; // backend limit for avatars
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

/** 88px avatar with "Змінити фото" (and, when a photo exists, a way to remove it). */
export function AvatarUploader({ showHint }: { showHint?: boolean }) {
  const { t } = useTranslation();
  const user = useSelector(selectUser);
  const toast = useToast();
  const apiError = useApiError();
  const input = useRef<HTMLInputElement>(null);
  const [upload, { isLoading: uploading }] = useUploadAvatarMutation();
  const [remove, { isLoading: removing }] = useDeleteAvatarMutation();
  if (!user) return null;

  const photo = assetUrl(user.avatarUrl);
  const busy = uploading || removing;

  const onPick = async (file: File | undefined) => {
    if (!file) return;
    if (!TYPES.includes(file.type)) return toast(t('profile.card.photoBadType'));
    if (file.size > MAX_BYTES) return toast(t('profile.card.photoTooLarge'));
    try {
      await upload(file).unwrap();
      toast(t('profile.card.photoUpdated'));
    } catch (err) {
      toast(apiError(err));
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex size-[88px] items-center justify-center overflow-hidden rounded-full bg-accent-tint text-[30px] font-extrabold leading-[1.45] text-ink">
        {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : initials(user.name)}
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          disabled={busy}
          onClick={() => input.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-r8 px-1 py-0.5 text-[13px] font-bold text-ink hover:text-accent-pressed disabled:opacity-55"
        >
          <Camera size={17} className="text-accent" aria-hidden />
          {t('profile.card.changePhoto')}
        </button>
        {photo && (
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              try {
                await remove().unwrap();
                toast(t('profile.card.photoRemoved'));
              } catch (err) {
                toast(apiError(err));
              }
            }}
            className="rounded-r8 px-1 py-0.5 text-[13px] text-ink-muted hover:text-ink disabled:opacity-55"
          >
            {t('profile.card.removePhoto')}
          </button>
        )}
      </div>

      {showHint && <p className="text-[11px] text-ink-muted">{t('profile.card.photoHint')}</p>}

      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          void onPick(file);
        }}
      />
    </div>
  );
}
