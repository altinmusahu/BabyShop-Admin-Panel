import { useMutation, useQueryClient } from '@tanstack/react-query';
import { pendingApi } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { isStaffRole, sessionStore } from '@/shared/api/session';
import { read, write } from '@/shared/api/source';
import type { LoginValues } from '../schemas/loginSchema';
import { loginResponseSchema } from './schemas';

export type LoginOutcome = 'signedIn' | 'noAccess';

/**
 * POST /api/auth/login_admin. The API sets the HttpOnly `access_token` cookie and answers who
 * signed in. Only Staff and Admin get in: anyone else gets no session, and the form says politely
 * that the back office is not for them.
 */
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: LoginValues): Promise<LoginOutcome> => {
      const result = await read(loginResponseSchema, () =>
        pendingApi.POST('/api/auth/login_admin', { body: values }),
      );

      if (!isStaffRole(result.role)) return 'noAccess';
      queryClient.removeQueries({ queryKey: queryKeys.session() });
      sessionStore.set({ userId: result.userId, role: result.role });
      return 'signedIn';
    },
  });
}

/**
 * POST /api/auth/logout clears the cookie (scripts cannot). The session ends here even if that
 * call fails, along with everything cached for this person.
 */
export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => write(() => pendingApi.POST('/api/auth/logout')).catch(() => undefined),
    onSettled: () => {
      sessionStore.set(null);
      queryClient.clear();
    },
  });
}
