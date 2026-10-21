import { queryOptions } from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { read } from '@/shared/api/source';
import { meSchema } from './schemas';

export const authQueries = {
  /** GET /api/users/me: the signed-in member of staff. */
  me: () =>
    queryOptions({
      queryKey: queryKeys.me(),
      queryFn: ({ signal }) => read(meSchema, () => api.GET('/api/users/me', { signal })),
      staleTime: Infinity,
    }),
};
