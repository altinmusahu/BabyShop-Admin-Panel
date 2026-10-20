import type { StatusTone } from '@/shared/ui';
import type { OrderListItem } from '../api/schemas';

/** `10248` → `BB-10248`, as on the customer's confirmation e-mail. */
export function orderLabel(orderNumber: number): string {
  return `BB-${String(orderNumber)}`;
}

/** `Sara Meier` → `Sara M.`: enough to recognise the parcel, less exposed on screen. */
export function shortName(firstName: string, lastName: string): string {
  const initial = lastName.trim().charAt(0);
  return initial ? `${firstName} ${initial}.` : firstName;
}

export type OrderBadge = 'gift' | 'invoice' | 'paid';

/** What the dashboard's "Statut" pill says: a gift first, then an unpaid invoice, else paid. */
export function orderBadge(order: Pick<OrderListItem, 'tags' | 'paymentMethod'>): {
  key: OrderBadge;
  tone: StatusTone;
} {
  if (order.tags.includes('Gift')) return { key: 'gift', tone: 'coeur' };
  if (order.paymentMethod === 'Invoice') return { key: 'invoice', tone: 'soleil' };
  return { key: 'paid', tone: 'ciel' };
}
