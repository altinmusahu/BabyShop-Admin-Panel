import { queryOptions } from '@tanstack/react-query';
import { pendingApi } from '@/shared/api/client';
import { queryKeys, type CustomersQuery } from '@/shared/api/keys';
import { read } from '@/shared/api/source';
import { sampleCustomerPage } from './sample';
import { customerPageSchema } from './schemas';

export const CUSTOMERS_PAGE_SIZE = 20;

export const customersQueries = {
  list: (query: CustomersQuery) =>
    queryOptions({
      queryKey: queryKeys.customers(query),
      queryFn: ({ signal }) =>
        read(
          customerPageSchema,
          () => sampleCustomerPage(query, CUSTOMERS_PAGE_SIZE),
          () =>
            pendingApi.GET('/api/admin/customers', {
              params: {
                query: {
                  segment: query.segment,
                  q: query.q || undefined,
                  sort: query.sort || undefined,
                  page: query.page,
                  pageSize: CUSTOMERS_PAGE_SIZE,
                },
              },
              signal,
            }),
        ),
    }),
};
