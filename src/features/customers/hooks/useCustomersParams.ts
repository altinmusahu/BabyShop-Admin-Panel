import { z } from 'zod';
import { useSearchState } from '@/shared/lib/useSearchState';
import { customerSegments, customerSorts } from '../api/schemas';

const sortPattern = new RegExp(`^(?:${customerSorts.join('|')})-(?:asc|desc)$`);

const customersParams = z.object({
  segment: z.enum(customerSegments).catch('tous'),
  q: z.string().catch(''),
  /** `spent-desc`; empty = the API's default order. */
  tri: z.string().regex(sortPattern).catch(''),
  page: z.coerce.number().int().min(1).catch(1),
});

/** `/clients?segment=attendent&q=lausanne&tri=spent-desc&page=2` */
export function useCustomersParams() {
  return useSearchState(customersParams);
}
