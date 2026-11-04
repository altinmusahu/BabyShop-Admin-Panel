import type { StockRow } from '../api/schemas';

/** `62 · Écru`, or the barcode when the variant has neither size nor colour. */
export function variantPart(row: Pick<StockRow, 'size' | 'color' | 'barcode'>): string {
  return [row.size, row.color].filter(Boolean).join(' · ') || row.barcode;
}

/** `Body croisé · 62 · Écru`: the product (or `untitled` without a name), then its variant. */
export function rowLabel(
  row: Pick<StockRow, 'productName' | 'size' | 'color' | 'barcode'>,
  untitled: string,
): string {
  return `${row.productName ?? untitled} · ${variantPart(row)}`;
}
