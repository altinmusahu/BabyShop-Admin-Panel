import { queryOptions } from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { queryKeys, type StockListQuery } from '@/shared/api/keys';
import { read } from '@/shared/api/source';
import { stockPageSchema } from './schemas';

export const STOCK_PAGE_SIZE = 25;

export const stockQueries = {
  /** GET /api/stock: one page of variants with their stock, filtered and sorted by the API. */
  list: (query: StockListQuery) =>
    queryOptions({
      queryKey: queryKeys.stockList(query),
      queryFn: ({ signal }) =>
        read(stockPageSchema, () =>
          api.GET('/api/stock', {
            params: {
              query: {
                language: query.locale,
                view: query.view,
                page: query.page,
                pageSize: STOCK_PAGE_SIZE,
                ...(query.q ? { q: query.q } : {}),
                ...(query.sort ? { sort: query.sort } : {}),
              },
            },
            signal,
          }),
        ),
    }),
};
