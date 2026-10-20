import { queryOptions } from '@tanstack/react-query';
import { pendingApi } from '@/shared/api/client';
import { queryKeys, type ProductsQuery } from '@/shared/api/keys';
import { read } from '@/shared/api/source';
import type { Locale } from '@/shared/i18n/config';
import { sampleAgeRanges, sampleCategories, sampleProductList, sampleProducts } from './sample';
import {
  ageRangesSchema,
  categoriesSchema,
  productDetailSchema,
  productPageSchema,
} from './schemas';

export const PRODUCTS_PAGE_SIZE = 20;

function sampleProductPage({ q, page, locale }: ProductsQuery) {
  const needle = q.toLocaleLowerCase();
  const matching = sampleProductList(locale).filter(
    (product) => !needle || (product.name ?? '').toLocaleLowerCase().includes(needle),
  );
  const start = (page - 1) * PRODUCTS_PAGE_SIZE;
  return {
    items: matching.slice(start, start + PRODUCTS_PAGE_SIZE),
    page,
    pageSize: PRODUCTS_PAGE_SIZE,
    totalCount: matching.length,
  };
}

function sampleProduct(productId: string) {
  const product = sampleProducts.find((item) => item.id === productId);
  if (!product) throw new Error(`Unknown sample product ${productId}`);
  return product;
}

export const catalogQueries = {
  products: (query: ProductsQuery) =>
    queryOptions({
      queryKey: queryKeys.products(query),
      queryFn: ({ signal }) =>
        read(
          productPageSchema,
          () => sampleProductPage(query),
          () =>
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
        read(
          productDetailSchema,
          () => sampleProduct(productId),
          () =>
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
        read(
          categoriesSchema,
          () => sampleCategories(locale),
          () =>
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
        read(
          ageRangesSchema,
          () => sampleAgeRanges(locale),
          () =>
            pendingApi.GET('/api/admin/age-ranges', {
              params: { query: { language: locale } },
              signal,
            }),
        ),
      staleTime: Infinity,
    }),
};
