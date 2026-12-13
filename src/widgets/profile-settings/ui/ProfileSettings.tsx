import { useState } from 'react';
import { LanguageSetting, ThemeSetting } from '@/features/app-settings';
import { ProfileEditor, ProfileView } from '@/features/edit-profile';
import { DeleteAccountCard } from '@/features/delete-account';
import { PremiumCard } from '@/features/premium-membership';
import { SignOutRow } from '@/features/sign-out';

/** Profile card (view/edit) on the left, settings stack on the right; stacks on small screens. */
export function ProfileSettings() {
  const [editing, setEditing] = useState(false);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      {editing ? <ProfileEditor onDone={() => setEditing(false)} /> : <ProfileView onEdit={() => setEditing(true)} />}

      <div className="flex min-w-0 flex-col gap-4">
        <LanguageSetting />
        <ThemeSetting />
        <PremiumCard />
        <SignOutRow />
        <DeleteAccountCard />
      </div>
    </div>
  );
}
