import { baseApi } from '@/shared/api/baseApi';
import type { DataEnvelope } from '@/shared/api/baseApi';
import type { User } from '../model/types';

export type UpdateMePayload = Partial<Pick<User, 'name' | 'username' | 'email' | 'bio' | 'language' | 'theme' | 'cloudSyncEnabled'>>;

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
    /** Mocked on the backend (no payment provider): grants 30 days of Premium. */
    activatePremium: build.mutation<User, void>({
      query: () => ({ url: '/users/me/premium', method: 'POST' }),
      transformResponse: unwrap,
      invalidatesTags: ['Recipe'],
    }),
    cancelPremium: build.mutation<User, void>({
      query: () => ({ url: '/users/me/premium', method: 'DELETE' }),
      transformResponse: unwrap,
      invalidatesTags: ['Recipe'],
    }),
  }),
});

export const {
  useGetMeQuery,
  useUpdateMeMutation,
  useUploadAvatarMutation,
  useDeleteAvatarMutation,
  useActivatePremiumMutation,
  useCancelPremiumMutation,
} = sessionApi;
