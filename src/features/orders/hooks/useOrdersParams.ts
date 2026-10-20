import { z } from 'zod';
import { useSearchState } from '@/shared/lib/useSearchState';
import { orderViews } from '../api/schemas';

const ordersParams = z.object({
  vue: z.enum(orderViews).catch('a-preparer'),
  page: z.coerce.number().int().min(1).catch(1),
  /** The order shown in the preview panel; the first row when empty. */
  commande: z.string().catch(''),
});

/** `/commandes?vue=expediees&page=2&commande=ord-10230` */
export function useOrdersParams() {
  return useSearchState(ordersParams);
}
