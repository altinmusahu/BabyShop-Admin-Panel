import { useMutation, useQueryClient } from '@tanstack/react-query';
import { pendingApi } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { write } from '@/shared/api/source';
import { sampleOrders } from './sample';

function sampleOrder(orderId: string) {
  const order = sampleOrders.find((item) => item.id === orderId);
  if (!order) throw new Error(`Unknown sample order ${orderId}`);
  return order;
}

/**
 * "Marquer comme expédiée": the order leaves "À préparer". Changes the lists, the tab counts, the
 * order itself and the dashboard figures — nothing else.
 */
export function useMarkShipped() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderId: string) =>
      write(
        () => {
          sampleOrder(orderId).fulfillment = 'Shipped';
        },
        () =>
          pendingApi.POST('/api/admin/orders/{id}/shipped', { params: { path: { id: orderId } } }),
      ),
    onSuccess: (_, orderId) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.orderLists() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.orderTabs() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.orderDetail(orderId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboards() }),
      ]),
  });
}

/** "Ajouter une note interne": only staff see it. Changes the order alone. */
export function useAddInternalNote(orderId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (text: string) =>
      write(
        () => {
          sampleOrder(orderId).notes.push({
            id: `note-${String(Date.now())}`,
            text,
            createdAt: new Date().toISOString(),
          });
        },
        () =>
          pendingApi.POST('/api/admin/orders/{id}/notes', {
            params: { path: { id: orderId } },
            body: { text },
          }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.orderDetail(orderId) }),
  });
}

type Document = 'labels' | 'delivery-notes';

/**
 * La Poste labels or delivery notes for the selected orders, as one PDF the API prepares.
 * Changes nothing in the cache.
 */
export function usePrintDocuments(document: Document) {
  return useMutation({
    mutationFn: (orderIds: string[]) =>
      write(
        () => undefined,
        () =>
          pendingApi.POST(`/api/admin/orders/${document}`, {
            body: { orderIds },
            parseAs: 'blob',
          }),
      ),
  });
}
