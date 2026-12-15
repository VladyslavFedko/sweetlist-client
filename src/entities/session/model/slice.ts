import { createSlice, isAnyOf } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { tokenStorage } from '@/shared/lib/tokenStorage';
import { sessionApi } from '../api/sessionApi';
import type { AuthResult, User } from './types';

interface SessionState {
  token: string | null;
  user: User | null;
}

const initialState: SessionState = { token: tokenStorage.get(), user: null };

const {
  getMe,
  updateMe,
  uploadAvatar,
  deleteAvatar,
  syncCheckoutSession,
  activateTestPremium,
  cancelSubscription,
  resumeSubscription,
} = sessionApi.endpoints;

const slice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    setCredentials(state, { payload }: PayloadAction<AuthResult>) {
      state.token = payload.token;
      state.user = payload.user;
    },
    logout(state) {
      state.token = null;
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    // Every endpoint below answers with the fresh account, which becomes the session user.
    builder.addMatcher(
      isAnyOf(
        getMe.matchFulfilled,
        updateMe.matchFulfilled,
        uploadAvatar.matchFulfilled,
        deleteAvatar.matchFulfilled,
        syncCheckoutSession.matchFulfilled,
        activateTestPremium.matchFulfilled,
        cancelSubscription.matchFulfilled,
        resumeSubscription.matchFulfilled,
      ),
      (state, { payload }) => {
        state.user = payload;
      },
    );
  },
});

export const { setCredentials, logout } = slice.actions;
export const sessionReducer = slice.reducer;

type WithSession = { session: SessionState };
export const selectToken = (s: WithSession) => s.session.token;
export const selectUser = (s: WithSession) => s.session.user;
