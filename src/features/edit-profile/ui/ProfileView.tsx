import { Pencil, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { selectUser } from '@/entities/session';
import { AvatarUploader } from './AvatarUploader';

export function ProfileView({ onEdit }: { onEdit: () => void }) {
  const { t } = useTranslation();
  const user = useSelector(selectUser);
  if (!user) return null;

  return (
    <section className="flex flex-col gap-6 rounded-r16 bg-card p-6" aria-labelledby="profile-title">
      <header className="flex items-center justify-between">
        <h2 id="profile-title" className="text-[20px] font-extrabold leading-[1.45] text-ink">{t('profile.card.title')}</h2>
        <UserRound size={20} className="text-ink-muted" aria-hidden />
      </header>

      <AvatarUploader />

      <div className="flex flex-col gap-5">
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="break-words text-2xl font-extrabold text-ink">{user.name}</p>
          <p className="break-all text-[14px] leading-[1.45] text-ink-muted">@{user.username}</p>
          <p className="break-all text-[14px] leading-[1.45] text-ink-muted">{user.email}</p>
          <span className="rounded-full bg-accent-tint px-2.5 py-1 text-[12px] leading-[1.45] text-ink">{t('home.profileRole')}</span>
        </div>

        <div className="flex flex-col gap-1.5 leading-[1.45]">
          <h3 className="text-[12px] font-bold text-ink-muted">{t('profile.card.about')}</h3>
          <p className={`whitespace-pre-line break-words text-[15px] ${user.bio ? 'text-ink' : 'text-ink-muted'}`}>
            {user.bio || t('profile.card.aboutEmpty')}
          </p>
        </div>

        <button
          type="button"
          onClick={onEdit}
          className="flex h-12 items-center justify-center gap-2 rounded-r12 bg-warm px-4 text-[14px] font-bold text-ink hover:bg-accent-tint"
        >
          <Pencil size={18} aria-hidden />
          {t('profile.card.edit')}
        </button>
      </div>
    </section>
  );
}
