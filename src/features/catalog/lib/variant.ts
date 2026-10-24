import type { Variant } from '../api/schemas';

/** `62 · Écru`, or the barcode when the variant has neither size nor colour. */
export function variantLabel(variant: Pick<Variant, 'size' | 'color' | 'barcode'>): string {
  return [variant.size, variant.color].filter(Boolean).join(' · ') || variant.barcode;
}
