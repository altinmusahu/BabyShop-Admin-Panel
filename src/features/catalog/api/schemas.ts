import { z } from 'zod';
import { locales } from '@/shared/i18n/config';

export const productStatusSchema = z.enum(['Active', 'Draft', 'Archived']);
export type ProductStatus = z.output<typeof productStatusSchema>;

/** Background of a photo slot while the picture loads (and of the drawn placeholder). */
export const imageToneSchema = z.enum(['peche', 'soleil', 'menthe', 'ciel']);
export type ImageTone = z.output<typeof imageToneSchema>;

export const productListItemSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  categoryLabel: z.string(),
  status: productStatusSchema,
  fromPrice: z.number().nullable(),
  variantCount: z.number().int(),
  available: z.number().int(),
});

export const productPageSchema = z.object({
  items: z.array(productListItemSchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  totalCount: z.number().int(),
});

export type ProductListItem = z.output<typeof productListItemSchema>;
export type ProductPage = z.output<typeof productPageSchema>;

const translationSchema = z.object({
  name: z.string(),
  description: z.string().nullable(),
  metaTitle: z.string().nullable(),
});

export const variantSchema = z.object({
  id: z.string(),
  size: z.string(),
  color: z.string(),
  sku: z.string(),
  price: z.number(),
  available: z.number().int(),
  /** Customers waiting for an e-mail when the size is back. */
  stockAlerts: z.number().int(),
});

export const productImageSchema = z.object({
  id: z.string(),
  url: z.string().nullable(),
  tone: imageToneSchema,
  isPrimary: z.boolean(),
});

export const productDetailSchema = z.object({
  id: z.string(),
  status: productStatusSchema,
  categoryId: z.string(),
  /** One entry per shop language; `null` until it is translated. */
  translations: z.record(z.enum(locales), translationSchema.nullable()),
  price: z.number(),
  compareAtPrice: z.number().nullable(),
  vatRate: z.number(),
  ageRangeIds: z.array(z.string()),
  tags: z.array(z.string()),
  slug: z.string(),
  images: z.array(productImageSchema),
  variants: z.array(variantSchema),
});

export type Variant = z.output<typeof variantSchema>;
export type ProductImage = z.output<typeof productImageSchema>;
export type ProductDetail = z.output<typeof productDetailSchema>;

export const categoriesSchema = z.array(
  z.object({ id: z.string(), label: z.string(), parent: z.string().nullable() }),
);
export const ageRangesSchema = z.array(z.object({ id: z.string(), label: z.string() }));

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
export type Category = z.output<typeof categoriesSchema>[number];
export type CategoryTranslation = z.output<typeof categoryTranslationsSchema>[number];
export type AgeRange = z.output<typeof ageRangesSchema>[number];
