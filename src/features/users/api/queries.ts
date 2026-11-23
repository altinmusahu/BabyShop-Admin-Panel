import { queryOptions } from '@tanstack/react-query';
import { userPageSchema } from '@/features/customers';
import { api } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { read } from '@/shared/api/source';

export const userList = (page: number) =>
  queryOptions({
    queryKey: queryKeys.users(page),
    queryFn: ({ signal }) =>
      read(userPageSchema, () =>
        api.GET('/api/users', { params: { query: { page, pageSize: 25 } }, signal }),
      ),
  });
