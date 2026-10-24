import { queryOptions } from '@tanstack/react-query';
import { api, pendingApi } from '@/shared/api/client';
import { queryKeys, type AllOrdersQuery } from '@/shared/api/keys';
import { read } from '@/shared/api/source';
import type { Locale } from '@/shared/i18n/config';
import {
  allOrdersPageSchema,
  orderDetailSchema,
  orderPageSchema,
  orderTabsSchema,
  type OrderView,
} from './schemas';

export const ORDERS_PAGE_SIZE = 20;

type OrdersListQuery = { view: OrderView; page: number; pageSize?: number; locale: Locale };

export const ordersQueries = {
  /** One tab of the orders list, newest first. */
  list: ({ view, page, pageSize = ORDERS_PAGE_SIZE, locale }: OrdersListQuery) =>
    queryOptions({
      queryKey: queryKeys.orders({ view, page, pageSize, locale }),
      queryFn: ({ signal }) =>
        read(orderPageSchema, () =>
          pendingApi.GET('/api/admin/orders', {
            params: { query: { view, page, pageSize, language: locale } },
            signal,
          }),
        ),
    }),

  /** Every order between two creation days (both included); `status` empty for all of them. */
  all: (query: AllOrdersQuery) =>
    queryOptions({
      queryKey: queryKeys.allOrders(query),
      queryFn: ({ signal }) =>
        read(allOrdersPageSchema, () =>
          api.GET('/api/orders/all_orders', {
            params: {
              query: {
                ...(query.status ? { status: query.status } : {}),
                startTime: query.start,
                endTime: query.end,
                page: query.page,
                pageSize: ORDERS_PAGE_SIZE,
              },
            },
            signal,
          }),
        ),
    }),

  tabs: () =>
    queryOptions({
      queryKey: queryKeys.orderTabs(),
      queryFn: ({ signal }) =>
        read(orderTabsSchema, () => pendingApi.GET('/api/admin/orders/tabs', { signal })),
    }),

  detail: (orderId: string, locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.order(orderId, locale),
      queryFn: ({ signal }) =>
        read(orderDetailSchema, () =>
          pendingApi.GET('/api/admin/orders/{id}', {
            params: { path: { id: orderId }, query: { language: locale } },
            signal,
          }),
        ),
    }),
};
