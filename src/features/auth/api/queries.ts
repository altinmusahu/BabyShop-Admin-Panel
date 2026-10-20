import { queryOptions } from '@tanstack/react-query';
import { api, unwrapAs } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { sampleResponse } from '@/shared/api/sample';
import { env } from '@/shared/config/env';
import { meSchema } from './schemas';

const SAMPLE_ME = {
  id: 'sample-admin',
  email: 'altin@babyin.ch',
  firstName: 'Altin',
  lastName: 'Musahu',
  role: 'Admin',
} as const;

export const authQueries = {
  /** GET /api/users/me: the signed-in member of staff. */
  me: () =>
    queryOptions({
      queryKey: queryKeys.me(),
      queryFn: ({ signal }) =>
        env.VITE_SAMPLE_DATA
          ? sampleResponse(meSchema, SAMPLE_ME)
          : unwrapAs(meSchema, api.GET('/api/users/me', { signal })),
      staleTime: Infinity,
    }),
};
