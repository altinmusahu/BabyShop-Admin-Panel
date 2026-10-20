import { queryOptions } from '@tanstack/react-query';
import { pendingApi } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { read } from '@/shared/api/source';
import type { Locale } from '@/shared/i18n/config';
import { sampleOrders, sampleOrdersIn, sampleOrderTabs } from './sample';
import { orderDetailSchema, orderPageSchema, orderTabsSchema, type OrderView } from './schemas';

export const ORDERS_PAGE_SIZE = 20;

type OrdersListQuery = { view: OrderView; page: number; pageSize?: number; locale: Locale };

export const ordersQueries = {
  /** One tab of the orders list, newest first. */
  list: ({ view, page, pageSize = ORDERS_PAGE_SIZE, locale }: OrdersListQuery) =>
    queryOptions({
      queryKey: queryKeys.orders({ view, page, pageSize, locale }),
      queryFn: ({ signal }) =>
        read(
          orderPageSchema,
          () => {
            const matching = sampleOrdersIn(view);
            const start = (page - 1) * pageSize;
            return {
              items: matching.slice(start, start + pageSize),
              page,
              pageSize,
              totalCount: matching.length,
            };
          },
          () =>
            pendingApi.GET('/api/admin/orders', {
              params: { query: { view, page, pageSize, language: locale } },
              signal,
            }),
        ),
    }),

  tabs: () =>
    queryOptions({
      queryKey: queryKeys.orderTabs(),
      queryFn: ({ signal }) =>
        read(orderTabsSchema, sampleOrderTabs, () =>
          pendingApi.GET('/api/admin/orders/tabs', { signal }),
        ),
    }),

  detail: (orderId: string, locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.order(orderId, locale),
      queryFn: ({ signal }) =>
        read(
          orderDetailSchema,
          () => {
            const order = sampleOrders.find((item) => item.id === orderId);
            if (!order) throw new Error(`Unknown sample order ${orderId}`);
            return order;
          },
          () =>
            pendingApi.GET('/api/admin/orders/{id}', {
              params: { path: { id: orderId }, query: { language: locale } },
              signal,
            }),
        ),
    }),
};
