import { baseApi } from '@/shared/api/baseApi';
import type { DataEnvelope } from '@/shared/api/baseApi';
import type { User } from '../model/types';

export type UpdateMePayload = Partial<Pick<User, 'name' | 'username' | 'email' | 'bio' | 'language' | 'theme'>>;

const unwrap = (res: DataEnvelope<User>) => res.data;

export const sessionApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getMe: build.query<User, void>({
      query: () => '/users/me',
      transformResponse: unwrap,
      providesTags: ['Me'],
    }),
    updateMe: build.mutation<User, UpdateMePayload>({
      query: (body) => ({ url: '/users/me', method: 'PATCH', body }),
      transformResponse: unwrap,
    }),
    uploadAvatar: build.mutation<User, File>({
      query: (file) => {
        const body = new FormData();
        body.append('avatar', file);
        return { url: '/users/me/avatar', method: 'POST', body };
      },
      transformResponse: unwrap,
    }),
    deleteAvatar: build.mutation<User, void>({
      query: () => ({ url: '/users/me/avatar', method: 'DELETE' }),
      transformResponse: unwrap,
    }),

    // ---- Premium via Stripe Checkout ----
    /** Starts a subscription checkout; the answer holds the hosted Stripe payment page URL. */
    createCheckoutSession: build.mutation<{ url: string }, void>({
      query: () => ({ url: '/payments/create-checkout-session', method: 'POST' }),
      transformResponse: (res: DataEnvelope<{ url: string }>) => res.data,
    }),
    /** Confirms the `session_id` from the success redirect; the answer is the refreshed account. */
    syncCheckoutSession: build.mutation<User, string>({
      query: (sessionId) => ({ url: '/payments/sync-session', method: 'POST', body: { sessionId } }),
      transformResponse: unwrap,
      invalidatesTags: ['Recipe'],
    }),
    /** Development only (the server has no Stripe key): the built-in test checkout grants 30 days of Premium. */
    activateTestPremium: build.mutation<User, void>({
      query: () => ({ url: '/payments/test-activate', method: 'POST' }),
      transformResponse: unwrap,
    }),
    cancelSubscription: build.mutation<User, void>({
      query: () => ({ url: '/payments/cancel-subscription', method: 'POST' }),
      transformResponse: unwrap,
    }),
    resumeSubscription: build.mutation<User, void>({
      query: () => ({ url: '/payments/resume-subscription', method: 'POST' }),
      transformResponse: unwrap,
    }),

    /** Deletes the account (password required). The user's recipes are kept by the backend. */
    deleteAccount: build.mutation<void, { password: string }>({
      query: (body) => ({ url: '/users/me', method: 'DELETE', body }),
    }),
  }),
});

export const {
  useGetMeQuery,
  useLazyGetMeQuery,
  useUpdateMeMutation,
  useUploadAvatarMutation,
  useDeleteAvatarMutation,
  useCreateCheckoutSessionMutation,
  useSyncCheckoutSessionMutation,
  useActivateTestPremiumMutation,
  useCancelSubscriptionMutation,
  useResumeSubscriptionMutation,
  useDeleteAccountMutation,
} = sessionApi;
