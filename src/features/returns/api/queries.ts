import { queryOptions } from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { queryKeys, type ReturnsQuery } from '@/shared/api/keys';
import { read } from '@/shared/api/source';
import { returnDetailSchema, returnOrderSchema, returnPageSchema } from './schemas';

export const RETURNS_PAGE_SIZE = 20;

export const returnQueries = {
  /** GET /api/returns/all_returns (Staff): one page of returns, newest first. */
  list: (query: ReturnsQuery) =>
    queryOptions({
      queryKey: queryKeys.returns(query),
      queryFn: ({ signal }) =>
        read(returnPageSchema, () =>
          api.GET('/api/returns/all_returns', {
            params: {
              query: {
                page: query.page,
                pageSize: RETURNS_PAGE_SIZE,
                ...(query.status ? { status: query.status } : {}),
                ...(query.q ? { q: query.q } : {}),
              },
            },
            signal,
          }),
        ),
    }),

  /** GET /api/returns/{id}: the return, its lines and the staff's decisions so far. */
  detail: (returnId: string) =>
    queryOptions({
      queryKey: queryKeys.returnDetail(returnId),
      queryFn: ({ signal }) =>
        read(returnDetailSchema, () =>
          api.GET('/api/returns/{id}', { params: { path: { id: returnId } }, signal }),
        ),
    }),

  /** GET /api/orders/{id}: the order behind a return, for its product names and customer. */
  order: (orderId: string) =>
    queryOptions({
      queryKey: queryKeys.orderById(orderId),
      queryFn: ({ signal }) =>
        read(returnOrderSchema, () =>
          api.GET('/api/orders/{id}', { params: { path: { id: orderId } }, signal }),
        ),
    }),
};
