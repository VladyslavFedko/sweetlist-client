import { Pencil } from 'lucide-react';
import { useFormik } from 'formik';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { selectUser, useUpdateMeMutation } from '@/entities/session';
import { parseApiError } from '@/shared/api/errors';
import { zodValidate } from '@/shared/lib/zodFormik';
import { Button } from '@/shared/ui/Button';
import { useToast } from '@/shared/ui/Toast';
import { BIO_MAX, profileSchema } from '../model/schema';
import type { ProfileValues } from '../model/schema';
import { AvatarUploader } from './AvatarUploader';

const box =
  'w-full rounded-r12 border bg-card px-3 py-3 text-[14px] leading-[1.5] text-ink outline-none placeholder:text-ink-muted focus:border-accent';

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}

function Field({ id, label, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-bold leading-[1.45] text-ink">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function ProfileEditor({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation();
  const user = useSelector(selectUser);
  const toast = useToast();
  const [updateMe] = useUpdateMeMutation();
  const [formError, setFormError] = useState<string | null>(null);

  const formik = useFormik<ProfileValues>({
    initialValues: { name: user?.name ?? '', username: user?.username ?? '', email: user?.email ?? '', bio: user?.bio ?? '' },
    validate: zodValidate(profileSchema, t),
    onSubmit: async (values, helpers) => {
      setFormError(null);
      try {
        await updateMe({
          name: values.name.trim(),
          username: values.username.trim().toLowerCase(),
          email: values.email.trim(),
          bio: values.bio.trim() || null,
        }).unwrap();
        toast(t('profile.card.saved'));
        onDone();
      } catch (err) {
        const { code } = parseApiError(err);
        const message = t([`errors.${code}`, 'errors.UNKNOWN']);
        if (code === 'EMAIL_TAKEN') helpers.setFieldError('email', message);
        else if (code === 'USERNAME_TAKEN') helpers.setFieldError('username', message);
        else setFormError(message);
      }
    },
  });

  if (!user) return null;
  const err = (name: keyof ProfileValues) => (formik.touched[name] || formik.submitCount > 0 ? formik.errors[name] : undefined);
  const border = (name: keyof ProfileValues) => (err(name) ? 'border-danger' : 'border-line');

  return (
    <section className="flex flex-col gap-6 rounded-r16 bg-card p-6" aria-labelledby="profile-edit-title">
      <header className="flex items-center justify-between">
        <h2 id="profile-edit-title" className="text-[20px] font-extrabold leading-[1.45] text-ink">{t('profile.card.editTitle')}</h2>
        <Pencil size={20} className="text-ink-muted" aria-hidden />
      </header>

      <AvatarUploader showHint />

      <form onSubmit={formik.handleSubmit} noValidate className="flex flex-col gap-4">
        <Field id="pf-name" label={t('profile.card.fields.name')} error={err('name')}>
          <input
            id="pf-name"
            autoComplete="name"
            maxLength={100}
            aria-invalid={!!err('name')}
            aria-describedby={err('name') ? 'pf-name-error' : undefined}
            className={`${box} ${border('name')}`}
            {...formik.getFieldProps('name')}
          />
        </Field>

        <Field id="pf-username" label={t('profile.card.fields.username')} error={err('username')}>
          <div className="flex flex-col gap-1.5">
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[14px] text-ink-muted" aria-hidden>@</span>
              <input
                id="pf-username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={30}
                aria-invalid={!!err('username')}
                aria-describedby={err('username') ? 'pf-username-error' : undefined}
                className={`${box} ${border('username')} pl-8`}
                {...formik.getFieldProps('username')}
              />
            </div>
            <p className="text-[12px] text-ink-muted">{t('profile.card.usernameHint')}</p>
          </div>
        </Field>

        <Field id="pf-email" label={t('profile.card.fields.email')} error={err('email')}>
          <input
            id="pf-email"
            type="email"
            autoComplete="email"
            aria-invalid={!!err('email')}
            aria-describedby={err('email') ? 'pf-email-error' : undefined}
            className={`${box} ${border('email')}`}
            {...formik.getFieldProps('email')}
          />
        </Field>

        <div className="flex flex-col gap-1">
          <Field id="pf-bio" label={t('profile.card.fields.bio')} error={err('bio')}>
            <textarea
              id="pf-bio"
              rows={4}
              aria-invalid={!!err('bio')}
              aria-describedby={err('bio') ? 'pf-bio-error' : undefined}
              className={`${box} ${border('bio')} min-h-[98px] resize-y`}
              {...formik.getFieldProps('bio')}
            />
          </Field>
          <p className={`text-right text-[11px] ${formik.values.bio.length > BIO_MAX ? 'text-danger' : 'text-ink-muted'}`}>
            {formik.values.bio.length} / {BIO_MAX}
          </p>
        </div>

        {formError && <p role="alert" className="text-[13px] text-danger">{formError}</p>}

        <div className="flex gap-2">
          <Button type="button" variant="secondary" className="flex-1" onClick={onDone}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" className="flex-1" loading={formik.isSubmitting}>
            {t('common.save')}
          </Button>
        </div>
      </form>
    </section>
  );
}
