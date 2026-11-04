import { z } from 'zod';
import { useSearchState } from '@/shared/lib/useSearchState';
import { returnTabSlugs } from '../lib/returnStatus';

const returnsParams = z.object({
  statut: z.enum(returnTabSlugs).catch('a-traiter'),
  q: z.string().catch(''),
  page: z.coerce.number().int().min(1).catch(1),
});

/** `/retours?statut=recus&q=1042&page=2` */
export function useReturnsParams() {
  return useSearchState(returnsParams);
}
