import { z } from 'zod';

/** Statuses the back office sets; the API stores free text, so others are shown as they come. */
export const productStatuses = ['Active', 'Draft', 'Archived'] as const;
export type ProductStatus = (typeof productStatuses)[number];

const page = <T extends z.ZodType>(item: T) =>
  z.object({
    items: z.array(item),
    page: z.number().int(),
    pageSize: z.number().int(),
    totalCount: z.number().int(),
  });

/** `/api/products?language=` (`ProductListItemResponseDto`): one language, featured first. */
export const productListItemSchema = z.object({
  productId: z.string(),
  categoryId: z.string(),
  brandId: z.string(),
  brandName: z.string(),
  /** `null` when the product has no translation in that language. */
  name: z.string().nullable(),
  status: z.string(),
  isOrganic: z.boolean(),
  isFeatured: z.boolean(),
  /** Lowest price of the active variants; `null` without any. */
  fromPrice: z.number().nullable(),
  primaryImageUrl: z.string().nullable(),
});

export const productPageSchema = page(productListItemSchema);

export type ProductListItem = z.output<typeof productListItemSchema>;

/** `ProductVariantResponseDto`. `available` = on hand − reserved. */
export const variantSchema = z.object({
  id: z.string(),
  barcode: z.string(),
  ageRangeId: z.string().nullable(),
  size: z.string().nullable(),
  color: z.string().nullable(),
  price: z.number(),
  weightGrams: z.number().int().nullable(),
  isActive: z.boolean(),
  sortOrder: z.number().int(),
  available: z.number().int(),
});

/** `ProductImageResponseDto`: every image belongs to one variant. */
export const productImageSchema = z.object({
  id: z.string(),
  productVariantId: z.string(),
  fileUrl: z.string(),
  isPrimary: z.boolean(),
});

/** `/api/products/{id}?language=` (`ProductDetailsResponseDto`): texts in that language. */
export const productDetailSchema = z.object({
  productId: z.string(),
  categoryId: z.string(),
  brandId: z.string(),
  brandName: z.string(),
  language: z.string(),
  name: z.string().nullable(),
  description: z.string().nullable(),
  metaTitle: z.string().nullable(),
  metaDescription: z.string().nullable(),
  status: z.string(),
  /** A percentage: `8.1` = 8.1 %. */
  vatRate: z.number(),
  isOrganic: z.boolean(),
  isFeatured: z.boolean(),
  publishedAt: z.string().nullable(),
  variants: z.array(variantSchema),
  images: z.array(productImageSchema),
});

export type Variant = z.output<typeof variantSchema>;
export type ProductImage = z.output<typeof productImageSchema>;
export type ProductDetail = z.output<typeof productDetailSchema>;

/** `/api/variants/{id}/stock` (`StockResponseDto`). Available = on hand − reserved. */
export const stockSchema = z.object({
  productVariantId: z.string(),
  quantityOnHand: z.number().int(),
  quantityReserved: z.number().int(),
  available: z.number().int(),
  reorderLevel: z.number().int(),
});

export const stockMovementTypes = [
  'PurchaseReceived',
  'Sale',
  'Return',
  'Adjustment',
  'Damaged',
] as const;
export type StockMovementType = (typeof stockMovementTypes)[number];

/** `/api/variants/{id}/stock/movements`, newest first. */
export const stockMovementsSchema = z.array(
  z.object({
    id: z.string(),
    productVariantId: z.string(),
    type: z.enum(stockMovementTypes),
    quantityChange: z.number().int(),
    orderId: z.string().nullable(),
    purchaseOrderId: z.string().nullable(),
    returnRequestId: z.string().nullable(),
    note: z.string().nullable(),
    createdAt: z.string(),
  }),
);

export type Stock = z.output<typeof stockSchema>;
export type StockMovement = z.output<typeof stockMovementsSchema>[number];

/** `POST /api/products` and the other creations: `{ id }`. */
export const createdSchema = z.object({ id: z.string() });

/** `/api/age-ranges` (`AgeRangeResponseDto`). */
export const ageRangesSchema = z.array(
  z.object({
    id: z.string(),
    code: z.string(),
    label: z.string().nullable(),
    minMonths: z.number().int(),
    maxMonths: z.number().int(),
    sizeLabel: z.string().nullable(),
    sortOrder: z.number().int(),
  }),
);

/** `/api/categories?language=` (`CategoryTanslationsResponseDto`): one row per category. */
export const categoryTranslationsSchema = z.array(
  z.object({
    categoryTranslationId: z.string(),
    categoryId: z.string(),
    language: z.string(),
    name: z.string(),
    description: z.string().nullable(),
    metaTitle: z.string().nullable(),
    metaDescription: z.string().nullable(),
  }),
);

/** `/api/brands` (`BrandResponseDto`), sorted by name. */
export const brandsSchema = z.array(
  z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string(),
    logoUrl: z.string().nullable(),
    isActive: z.boolean(),
  }),
);

export type Brand = z.output<typeof brandsSchema>[number];
export type CategoryTranslation = z.output<typeof categoryTranslationsSchema>[number];
export type AgeRange = z.output<typeof ageRangesSchema>[number];
