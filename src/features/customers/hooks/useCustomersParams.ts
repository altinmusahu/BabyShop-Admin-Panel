import { z } from 'zod';
import { useSearchState } from '@/shared/lib/useSearchState';
import { customerSorts, customerStatusTabs } from '../api/schemas';

const sortPattern = new RegExp(`^(?:${customerSorts.join('|')})-(?:asc|desc)$`);

const customersParams = z.object({
  statut: z.enum(customerStatusTabs).catch('tous'),
  q: z.string().catch(''),
  /** `name-asc`; empty = the API's default order (newest first). */
  tri: z.string().regex(sortPattern).catch(''),
  page: z.coerce.number().int().min(1).catch(1),
});

/** `/clients?statut=suspendus&q=lausanne&tri=name-asc&page=2` */
export function useCustomersParams() {
  return useSearchState(customersParams);
}
