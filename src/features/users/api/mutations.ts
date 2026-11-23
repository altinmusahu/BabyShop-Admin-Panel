import { useMutation, useQueryClient } from '@tanstack/react-query';
import { pendingApi } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { write } from '@/shared/api/source';
import { initialPassword, type UserValues } from '../schemas/userForm';

/** Creates a Staff account whose password is `FirstnameLastname` (see `initialPassword`). */
export function useCreateUser() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (values: UserValues) =>
      write(() =>
        pendingApi.POST('/api/users/create-user', {
          body: {
            ...values,
            password: initialPassword(values.firstName, values.lastName),
            marketingConsent: false,
          },
        }),
      ),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.allUsers() }),
  });
}
