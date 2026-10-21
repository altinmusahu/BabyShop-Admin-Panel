import { queryOptions } from '@tanstack/react-query';
import { pendingApi } from '@/shared/api/client';
import { queryKeys, type ProductsQuery } from '@/shared/api/keys';
import { read } from '@/shared/api/source';
import type { Locale } from '@/shared/i18n/config';
import {
  ageRangesSchema,
  categoriesSchema,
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
