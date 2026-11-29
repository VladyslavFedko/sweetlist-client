import { z } from 'zod';

// Mirrors backend `updateProfileBody` (name 1–100, valid email ≤255, bio ≤200). Messages are i18n keys.
export const profileSchema = z.object({
  name: z.string().trim().min(1, 'validation.required').max(100, 'validation.nameMax'),
  email: z.string().trim().min(1, 'validation.required').email('validation.email').max(255, 'validation.email'),
  bio: z.string().trim().max(200, 'profile.card.bioMax'),
});

export type ProfileValues = z.infer<typeof profileSchema>;
export const BIO_MAX = 200;
