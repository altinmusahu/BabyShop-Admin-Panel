import type { StatusTone } from '@/shared/ui';

/** Up to this many left, a size shows as running low. */
const LOW_STOCK = 5;
/** Up to this many left, it is urgent. */
const CRITICAL_STOCK = 3;

/** Colour of a stock count: sold out and nearly gone in red, low in Soleil, fine in Menthe. */
export function stockTone(available: number): StatusTone {
  if (available <= CRITICAL_STOCK) return 'rouge';
  if (available <= LOW_STOCK) return 'soleil';
  return 'menthe';
}
