import { z } from 'zod';
import { useSearchState } from '@/shared/lib/useSearchState';

const productsParams = z.object({
  q: z.string().catch(''),
  page: z.coerce.number().int().min(1).catch(1),
});

/** `/produits?q=body&page=2` */
export function useProductsParams() {
  return useSearchState(productsParams);
}
