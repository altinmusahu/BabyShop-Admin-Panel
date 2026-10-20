import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, unwrapAs } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { sampleResponse } from '@/shared/api/sample';
import { isStaffRole, sessionStore } from '@/shared/api/session';
import { env } from '@/shared/config/env';
import type { LoginValues } from '../schemas/loginSchema';
import { loginResponseSchema } from './schemas';

const HOUR_MS = 3_600_000;

/** Sample mode signs in as an admin without a server, so every screen can be looked at. */
const sampleLogin = () =>
  sampleResponse(loginResponseSchema, {
    accessToken: 'sample',
    expiresAt: new Date(Date.now() + 8 * HOUR_MS).toISOString(),
    userId: 'sample-admin',
    role: 'Admin',
  });

export type LoginOutcome = 'signedIn' | 'noAccess';

/**
 * POST /api/auth/login. Only Staff and Admin get in: a customer's token is not stored, and the
 * form says politely that the back office is not for them.
 */
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: LoginValues): Promise<LoginOutcome> => {
      const result = env.VITE_SAMPLE_DATA
        ? await sampleLogin()
        : await unwrapAs(loginResponseSchema, api.POST('/api/auth/login', { body: values }));

      if (!isStaffRole(result.role)) return 'noAccess';
      queryClient.removeQueries({ queryKey: queryKeys.session() });
      sessionStore.set({ ...result, role: result.role });
      return 'signedIn';
    },
  });
}

/** Forgets the token and everything cached for this person. */
export function useLogout() {
  const queryClient = useQueryClient();

  return () => {
    sessionStore.set(null);
    queryClient.clear();
  };
}
