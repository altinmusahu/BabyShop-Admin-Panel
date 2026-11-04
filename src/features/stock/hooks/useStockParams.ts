import { z } from 'zod';
import { useSearchState } from '@/shared/lib/useSearchState';
import { stockSorts, stockViews } from '../api/schemas';

const sortPattern = new RegExp(`^(?:${stockSorts.join('|')})-(?:asc|desc)$`);

const stockParams = z.object({
  vue: z.enum(stockViews).catch('tous'),
  q: z.string().catch(''),
  /** `available-asc`; empty = the API's default order. */
  tri: z.string().regex(sortPattern).catch(''),
  page: z.coerce.number().int().min(1).catch(1),
});

/** `/stock?vue=bas&q=body&tri=available-asc&page=2` */
export function useStockParams() {
  return useSearchState(stockParams);
}
