import { queryOptions } from '@tanstack/react-query';
import { api, pendingApi } from '@/shared/api/client';
import { queryKeys, type ProductsQuery } from '@/shared/api/keys';
import { read } from '@/shared/api/source';
import type { Locale } from '@/shared/i18n/config';
import {
  ageRangesSchema,
  brandsSchema,
  categoriesSchema,
  categoryTranslationsSchema,
  productDetailSchema,
  productPageSchema,
} from './schemas';

export const PRODUCTS_PAGE_SIZE = 20;

export const catalogQueries = {
  products: (query: ProductsQuery) =>
    queryOptions({
      queryKey: queryKeys.products(query),
      queryFn: ({ signal }) =>
        read(productPageSchema, () =>
          pendingApi.GET('/api/admin/products', {
            params: {
              query: {
                language: query.locale,
                q: query.q || undefined,
                page: query.page,
                pageSize: PRODUCTS_PAGE_SIZE,
              },
            },
            signal,
          }),
        ),
    }),

  product: (productId: string) =>
    queryOptions({
      queryKey: queryKeys.product(productId),
      queryFn: ({ signal }) =>
        read(productDetailSchema, () =>
          pendingApi.GET('/api/admin/products/{id}', {
            params: { path: { id: productId } },
            signal,
          }),
        ),
    }),

  categories: (locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.categories(locale),
      queryFn: ({ signal }) =>
        read(categoriesSchema, () =>
          pendingApi.GET('/api/admin/categories', {
            params: { query: { language: locale } },
            signal,
          }),
        ),
      staleTime: Infinity,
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

  ageRanges: (locale: Locale) =>
    queryOptions({
      queryKey: queryKeys.ageRanges(locale),
      queryFn: ({ signal }) =>
        read(ageRangesSchema, () =>
          pendingApi.GET('/api/admin/age-ranges', {
            params: { query: { language: locale } },
            signal,
          }),
        ),
      staleTime: Infinity,
    }),
};
