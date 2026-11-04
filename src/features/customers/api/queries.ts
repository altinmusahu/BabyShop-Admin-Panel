import { queryOptions } from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { queryKeys, type CustomersQuery } from '@/shared/api/keys';
import { read } from '@/shared/api/source';
import { customerPageSchema, statusOfTab } from './schemas';

export const CUSTOMERS_PAGE_SIZE = 25;

export const customersQueries = {
  /**
   * GET /api/users?role=Customer: one page of customers, filtered by status, searched (name,
   * e-mail, phone) and sorted by the API.
   */
  list: (query: CustomersQuery) =>
    queryOptions({
      queryKey: queryKeys.customers(query),
      queryFn: ({ signal }) => {
        const status = statusOfTab[query.status];
        return read(customerPageSchema, () =>
          api.GET('/api/users', {
            params: {
              query: {
                role: 'Customer',
                page: query.page,
                pageSize: CUSTOMERS_PAGE_SIZE,
                // Only the filters in use: the API reads a missing one as "any".
                ...(status ? { status } : {}),
                ...(query.q ? { q: query.q } : {}),
                ...(query.sort ? { sort: query.sort } : {}),
              },
            },
            signal,
          }),
        );
      },
    }),
};
