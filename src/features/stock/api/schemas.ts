import { z } from 'zod';

/** Tabs of the Stock screen; the API decides what "low" means (available ≤ reorder level). */
export const stockViews = ['tous', 'bas', 'epuises'] as const;
export type StockView = (typeof stockViews)[number];

/** Columns the API can sort by. */
export const stockSorts = ['product', 'available', 'reorder'] as const;

/** One variant and its stock (`StockListItemResponseDto` of `GET /api/stock`, pending). */
export const stockRowSchema = z.object({
  variantId: z.string(),
  productId: z.string(),
  /** `null` when the product has no text in the language asked for. */
  productName: z.string().nullable(),
  barcode: z.string(),
  size: z.string().nullable(),
  color: z.string().nullable(),
  quantityOnHand: z.number().int(),
  quantityReserved: z.number().int(),
  available: z.number().int(),
  reorderLevel: z.number().int(),
});

export const stockPageSchema = z.object({
  items: z.array(stockRowSchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  totalCount: z.number().int(),
});

export type StockRow = z.output<typeof stockRowSchema>;
