import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, pendingApi } from '@/shared/api/client';
import { isStaffRole, signedOutStore, supplierScopeStore } from '@/shared/api/session';
import { read, write } from '@/shared/api/source';
import type { LoginValues } from '../schemas/loginSchema';
import { loginResponseSchema, sessionResponseSchema } from './schemas';

export type LoginOutcome =
  | { status: 'signedIn' }
  | { status: 'noAccess' }
  /** No password yet: the person chooses one before getting in. */
  | { status: 'mustSetPassword'; userId: string };

/**
 * Forgets everything cached for the previous account (another supplier's lists must never show).
 * The cookie the API just set is the session: the route guard reads it through /api/users/me.
 */
function useForgetPreviousAccount() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.clear();
    supplierScopeStore.set(null);
  };
}

/**
 * POST /api/auth/login_admin. The API sets the HttpOnly `access_token` cookie and answers who
 * signed in. Only Staff and Admin get in: anyone else gets no session, and the form says politely
 * that the back office is not for them.
 */
export function useLogin() {
  const forgetPreviousAccount = useForgetPreviousAccount();

  return useMutation({
    mutationFn: async (values: LoginValues): Promise<LoginOutcome> => {
      const result = await read(loginResponseSchema, () =>
        api.POST('/api/auth/login_admin', { body: values }),
      );

      if (!isStaffRole(result.role)) return { status: 'noAccess' };
      if (result.mustSetPassword) return { status: 'mustSetPassword', userId: result.userId };
      forgetPreviousAccount();
      return { status: 'signedIn' };
    },
  });
}

/**
 * POST /api/auth/signup_and_login: the first password of an account created without one. The API
 * saves it and sets the `access_token` cookie, so the person is signed in right away.
 */
export function useSetFirstPassword() {
  const forgetPreviousAccount = useForgetPreviousAccount();

  return useMutation({
    mutationFn: async (body: { userId: string; password: string }): Promise<void> => {
      const result = await read(sessionResponseSchema, () =>
        pendingApi.POST('/api/auth/signup_and_login', { body }),
      );
      // The API only accepts Staff and Admin here; anything else is a failure, not a session.
      if (!isStaffRole(result.role)) throw new Error('Not a back-office account');
      forgetPreviousAccount();
    },
  });
}

/**
 * POST /api/auth/logout clears the cookie (scripts cannot). Only then is the person signed out:
 * if the call fails the cookie is still valid, so they stay signed in and the menu says so.
 */
export function useLogout() {
  const forgetPreviousAccount = useForgetPreviousAccount();

  return useMutation({
    mutationFn: () => write(() => pendingApi.POST('/api/auth/logout')),
    onSuccess: () => {
      signedOutStore.set(true);
      forgetPreviousAccount();
    },
  });
}
