import { queryOptions } from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { queryKeys, type ProductsQuery } from '@/shared/api/keys';
import { read } from '@/shared/api/source';
import type { Locale } from '@/shared/i18n/config';
import {
  ageRangesSchema,
  brandsSchema,
  categoryTranslationsSchema,
  productDetailSchema,
  productPageSchema,
  stockMovementsSchema,
  stockSchema,
} from './schemas';

export const PRODUCTS_PAGE_SIZE = 20;

export const catalogQueries = {
  /** GET /api/products: every product (drafts included), featured first, names in `locale`. */
  products: (query: ProductsQuery) =>
    queryOptions({
      queryKey: queryKeys.products(query),
      queryFn: ({ signal }) =>
        read(productPageSchema, () =>
          api.GET('/api/products', {
            params: {
              query: {
                language: query.locale,
                ...(query.categoryId ? { categoryId: query.categoryId } : {}),
                page: query.page,
                pageSize: PRODUCTS_PAGE_SIZE,
              },
            },
            signal,
          }),
        ),
    }),

  /** GET /api/products/{id}: the product, its variants and images, texts in `locale`. */
  product: (productId: string, locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.product(productId, locale),
      queryFn: ({ signal }) =>
        read(productDetailSchema, () =>
          api.GET('/api/products/{id}', {
            params: { path: { id: productId }, query: { language: locale } },
            signal,
          }),
        ),
    }),

  /** GET /api/categories: the categories as written in one language. */
  categoryTranslations: (locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.categoryTranslations(locale),
      queryFn: ({ signal }) =>
        read(categoryTranslationsSchema, () =>
          api.GET('/api/categories', { params: { query: { language: locale } }, signal }),
        ),
    }),

  /** GET /api/brands: every brand, by name. */
  brands: () =>
    queryOptions({
      queryKey: queryKeys.brands(),
      queryFn: ({ signal }) => read(brandsSchema, () => api.GET('/api/brands', { signal })),
    }),

  /** GET /api/variants/{id}/stock: on hand, reserved, available, reorder level. */
  stock: (variantId: string) =>
    queryOptions({
      queryKey: queryKeys.stock(variantId),
      queryFn: ({ signal }) =>
        read(stockSchema, () =>
          api.GET('/api/variants/{variantId}/stock', {
            params: { path: { variantId } },
            signal,
          }),
        ),
    }),

  /** GET /api/variants/{id}/stock/movements: every change, newest first. */
  stockMovements: (variantId: string) =>
    queryOptions({
      queryKey: queryKeys.stockMovements(variantId),
      queryFn: ({ signal }) =>
        read(stockMovementsSchema, () =>
          api.GET('/api/variants/{variantId}/stock/movements', {
            params: { path: { variantId } },
            signal,
          }),
        ),
    }),

  /** GET /api/age-ranges: for a variant's age. Rarely changes. */
  ageRanges: () =>
    queryOptions({
      queryKey: queryKeys.ageRanges(),
      queryFn: ({ signal }) => read(ageRangesSchema, () => api.GET('/api/age-ranges', { signal })),
      staleTime: Infinity,
    }),
};
