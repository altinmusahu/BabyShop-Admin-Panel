import { useMutation, useQueryClient } from '@tanstack/react-query';
import { pendingApi } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { write } from '@/shared/api/source';
import type { UserValues } from '../schemas/userForm';

/**
 * Creates a Staff account without a password: the person chooses one at their first sign-in.
 * The API ignores `password` here but still expects the field, so it goes empty.
 */
export function useCreateUser() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (values: UserValues) =>
      write(() =>
        pendingApi.POST('/api/users/create-user', {
          body: { ...values, password: '', marketingConsent: false },
        }),
      ),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.allUsers() }),
  });
}
