import { z } from 'zod';

// Mirrors backend `updateProfileBody` (name 1–100, username 3–30 of a–z 0–9 _, valid email ≤255, bio ≤200). Messages are i18n keys.
export const profileSchema = z.object({
  name: z.string().trim().min(1, 'validation.required').max(100, 'validation.nameMax'),
  // The backend lower-cases the username before checking it, so "Maria_B" is accepted and stored as "maria_b".
  username: z
    .string()
    .trim()
    .min(1, 'validation.required')
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,30}$/, 'profile.card.usernameInvalid'),
  email: z.string().trim().min(1, 'validation.required').email('validation.email').max(255, 'validation.email'),
  bio: z.string().trim().max(200, 'profile.card.bioMax'),
});

export type ProfileValues = z.infer<typeof profileSchema>;
export const BIO_MAX = 200;
