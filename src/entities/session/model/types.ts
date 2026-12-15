export type Theme = 'light' | 'dark' | 'system';
export type UserLanguage = 'uk' | 'en';

/** Mirrors the backend `userView` (password hash and Stripe ids are never sent). */
export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  bio: string | null;
  avatarUrl: string | null;
  language: UserLanguage;
  theme: Theme;
  cloudSyncEnabled: boolean;
  lastSyncedAt: string | null;
  /** End of the paid Premium period. */
  premiumUntil: string | null;
  /** The subscription will not renew; Premium stays active until `premiumUntil`. */
  premiumCancelAtPeriodEnd: boolean;
  isPremium: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResult {
  user: User;
  token: string;
}
