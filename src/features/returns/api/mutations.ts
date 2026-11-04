import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import type { components } from '@/shared/api/schema';
import { write } from '@/shared/api/source';

export type ReturnStatusChange = components['schemas']['UpdateReturnStatusRequestDto'];

/**
 * PUT /api/returns/{id}/status (Staff): the new status, and optionally the amount granted and a
 * note. Changes the returns and the navigation badge; "Received" also puts the items marked for
 * restock back into stock, so the stock lists and product pages change too.
 */
export function useUpdateReturnStatus(returnId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (change: ReturnStatusChange) =>
      write(() =>
        api.PUT('/api/returns/{id}/status', { params: { path: { id: returnId } }, body: change }),
      ),
    onSuccess: (_data, change) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.allReturns() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.counts() }),
        ...(change.status === 'Received'
          ? [
              queryClient.invalidateQueries({ queryKey: queryKeys.allStockLists() }),
              queryClient.invalidateQueries({ queryKey: queryKeys.allLowStock() }),
              queryClient.invalidateQueries({ queryKey: queryKeys.allProductDetails() }),
            ]
          : []),
      ]),
  });
}
