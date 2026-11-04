import { queryOptions } from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { read } from '@/shared/api/source';
import { couponsSchema } from './schemas';

export const couponQueries = {
  /** GET /api/coupons (Staff): every promo code, as the API orders them. */
  list: () =>
    queryOptions({
      queryKey: queryKeys.coupons(),
      queryFn: ({ signal }) => read(couponsSchema, () => api.GET('/api/coupons', { signal })),
    }),
};
