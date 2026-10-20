import { queryOptions } from '@tanstack/react-query';
import { pendingApi } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { read } from '@/shared/api/source';
import type { Locale } from '@/shared/i18n/config';
import { sampleCounts, sampleDashboard, sampleLowStock } from './sample';
import { countsSchema, dashboardSchema, lowStockSchema } from './schemas';

const MINUTE_MS = 60_000;

export const dashboardQueries = {
  figures: (locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.dashboard(locale),
      queryFn: ({ signal }) =>
        read(dashboardSchema, sampleDashboard, () =>
          pendingApi.GET('/api/admin/dashboard', {
            params: { query: { language: locale } },
            signal,
          }),
        ),
      // Sales come in all day: refresh while the dashboard stays open.
      refetchInterval: 5 * MINUTE_MS,
    }),

  lowStock: (locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.lowStock(locale),
      queryFn: ({ signal }) =>
        read(
          lowStockSchema,
          () => sampleLowStock,
          () =>
            pendingApi.GET('/api/admin/stock/low', {
              params: { query: { language: locale } },
              signal,
            }),
        ),
    }),

  counts: () =>
    queryOptions({
      queryKey: queryKeys.counts(),
      queryFn: ({ signal }) =>
        read(
          countsSchema,
          () => sampleCounts,
          () => pendingApi.GET('/api/admin/counts', { signal }),
        ),
      refetchInterval: 5 * MINUTE_MS,
    }),
};
