import { z } from 'zod';
import { shopMonth } from '@/shared/lib/dates';
import { useSearchState } from '@/shared/lib/useSearchState';
import type { OrderStatus } from '../api/schemas';

/** The status filter in the URL, in French like the other lists; `toutes` sends no status. */
export const statusFilters = {
  toutes: null,
  'en-attente': 'Pending',
  passees: 'Placed',
  'en-cours': 'Processing',
  terminees: 'Completed',
  annulees: 'Cancelled',
} as const satisfies Record<string, OrderStatus | null>;

export type StatusFilter = keyof typeof statusFilters;

const isoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const allOrdersParams = z.object({
  statut: z.enum(Object.keys(statusFilters) as [StatusFilter, ...StatusFilter[]]).catch('toutes'),
  /** Creation days, both included; the current month by default. */
  du: isoDay.catch(() => shopMonth().start),
  au: isoDay.catch(() => shopMonth().end),
  page: z.coerce.number().int().min(1).catch(1),
});

/** `/commandes?statut=annulees&du=2026-09-01&au=2026-09-30&page=2` */
export function useAllOrdersParams() {
  return useSearchState(allOrdersParams);
}
