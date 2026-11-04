import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import type { components } from '@/shared/api/schema';
import type { Locale } from '@/shared/i18n/config';
import { read, write } from '@/shared/api/source';
import { createdSchema, stockSchema, type ProductDetail } from './schemas';

type Schemas = components['schemas'];
export type NewProduct = Schemas['CreateProductRequestDto'];
export type NewVariant = Schemas['CreateProductVariantRequestDto'];

/**
 * Everything about a product but its texts (`UpdateProductRequestDto`). Stricter than the
 * generated type, whose fields are all optional: the API needs every one of them.
 */
export type ProductSettingsInput = {
  categoryId: string;
  brandId: string;
  status: string;
  vatRate: number;
  isOrganic: boolean;
  isFeatured: boolean;
  publishedAt: string | null;
};

/** One language of a product (`UpsertProductTranslationRequestDto`), every field sent. */
export type ProductTranslationInput = {
  name: string;
  description: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
};

/**
 * POST /api/products: the product and its translations; answers its id, for the page that adds
 * variants and images next. Changes the product lists.
 */
export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (product: NewProduct) =>
      read(createdSchema, () => api.POST('/api/products', { body: product })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.productLists() }),
  });
}

/** POST /api/products/{id}/variants. Changes the product (every language) and the lists' price. */
export function useAddVariant(productId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variant: NewVariant) =>
      write(() =>
        api.POST('/api/products/{id}/variants', {
          params: { path: { id: productId } },
          body: variant,
        }),
      ),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.productDetail(productId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.productLists() }),
      ]),
  });
}

export type NewImage = { productVariantId: string; isPrimary: boolean; image: File };

/**
 * POST /api/products/{id}/images as multipart/form-data (ProductVariantId, IsPrimary, Image): the
 * API stores the file and the image, like brand logos. Changes the product and the lists' photo.
 */
export function useAddImage(productId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productVariantId, isPrimary, image }: NewImage) =>
      write(() => {
        const form = new FormData();
        form.append('ProductVariantId', productVariantId);
        form.append('IsPrimary', String(isPrimary));
        form.append('Image', image);
        return api.POST('/api/products/{id}/images', {
          params: { path: { id: productId } },
          body: { productVariantId, isPrimary },
          bodySerializer: () => form,
        });
      }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.productDetail(productId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.productLists() }),
      ]),
  });
}

export type NewCategoryTranslation = {
  language: string;
  name: string;
  description: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
};

/**
 * POST /api/categories: one new category, with a translation per language given. Changes every
 * category list (this screen and the product editor's choice), nothing else.
 */
export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (translations: NewCategoryTranslation[]) =>
      write(() => api.POST('/api/categories', { body: translations })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.allCategories() }),
  });
}

/** One language of a category (`UpdateCategoryTranslationRequestDto`). */
export type CategoryTranslationInput = components['schemas']['UpdateCategoryTranslationRequestDto'];

/** PUT one language of a category. Changes the category lists only. */
export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CategoryTranslationInput) =>
      write(() => api.PUT('/api/categories/edit-category', { body: input })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.allCategories() }),
  });
}

/** DELETE the category: the API removes it in every language. Changes the category lists only. */
export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (categoryId: string) =>
      write(() =>
        api.DELETE('/api/categories/delete-category', {
          params: { query: { categoryId } },
        }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.allCategories() }),
  });
}

export type NewAgeRange = components['schemas']['CreateAgeRangeRequestDto'];
/** `EditAgeRangeRequestDto`: the id travels in the body. */
export type AgeRangeChanges = components['schemas']['EditAgeRangeRequestDto'];

/**
 * POST /api/age-ranges (Staff). Changes the age range list only (this screen and the variant
 * form's choice share it).
 */
export function useCreateAgeRange() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (range: NewAgeRange) => write(() => api.POST('/api/age-ranges', { body: range })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.ageRanges() }),
  });
}

/**
 * PUT /api/age-ranges/edit-age-range (Staff), the id in the body. Changes the age range list
 * only: variants keep pointing at the same range.
 */
export function useUpdateAgeRange() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (range: AgeRangeChanges) =>
      write(() => api.PUT('/api/age-ranges/edit-age-range', { body: range })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.ageRanges() }),
  });
}

/**
 * DELETE /api/age-ranges/delete-age-range?id= (Staff). The database clears the range from the
 * variants that used it, so the product details change too.
 */
export function useDeleteAgeRange() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      write(() => api.DELETE('/api/age-ranges/delete-age-range', { params: { query: { id } } })),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.ageRanges() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.allProductDetails() }),
      ]),
  });
}

/** Text fields and an optional logo as multipart/form-data. The browser sets the boundary. */
function brandForm(fields: Record<string, string>, logo: File | null): FormData {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.append(name, value);
  if (logo) form.append('Logo', logo);
  return form;
}

export type NewBrand = { name: string; slug: string; logo: File | null };

/**
 * POST /api/brands (Name, Slug, Logo). The API stores the logo, lower-cases the slug and refuses
 * one already taken (400). Changes the brand list only.
 */
export function useCreateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, slug, logo }: NewBrand) =>
      write(() =>
        api.POST('/api/brands', {
          body: { name, slug },
          bodySerializer: () => brandForm({ Name: name, Slug: slug }, logo),
        }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.brands() }),
  });
}

/** `logo` replaces the current one; `removeLogo` drops it. Never both: a new file wins. */
export type BrandChanges = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  removeLogo: boolean;
  logo: File | null;
};

/** PUT /api/brands/{id}: name, slug, active, and the logo kept, replaced or removed. */
export function useUpdateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, name, slug, isActive, removeLogo, logo }: BrandChanges) =>
      write(() =>
        api.PUT('/api/brands/{id}', {
          params: { path: { id } },
          body: { name, slug, isActive, removeLogo: removeLogo && !logo },
          bodySerializer: () =>
            brandForm(
              {
                Name: name,
                Slug: slug,
                IsActive: String(isActive),
                RemoveLogo: String(removeLogo && !logo),
              },
              logo,
            ),
        }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.brands() }),
  });
}

/**
 * DELETE /api/brands/{id}. The API refuses (400) while products still use the brand; the screen
 * then offers to deactivate it instead. Changes the brand list only.
 */
export function useDeleteBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      write(() => api.DELETE('/api/brands/{id}', { params: { path: { id } } })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.brands() }),
  });
}

export type StockChange = {
  quantityChange: number;
  type: Schemas['StockMovementType'];
  note: string | null;
};

/**
 * POST /api/variants/{id}/stock/adjustments. The variant's "available" moves at once on the
 * product page (every language) and goes back if the API refuses (e.g. not enough stock). Changes
 * the product, this variant's stock and movements, and the low-stock list.
 */
export function useAdjustStock(productId: string, variantId: string) {
  const queryClient = useQueryClient();
  const detail = queryKeys.productDetail(productId);

  return useMutation({
    mutationFn: (change: StockChange) =>
      read(stockSchema, () =>
        api.POST('/api/variants/{variantId}/stock/adjustments', {
          params: { path: { variantId } },
          body: change,
        }),
      ),
    onMutate: async ({ quantityChange }) => {
      await queryClient.cancelQueries({ queryKey: detail });
      const before = queryClient.getQueriesData<ProductDetail>({ queryKey: detail });
      queryClient.setQueriesData<ProductDetail>(
        { queryKey: detail },
        (product) =>
          product && {
            ...product,
            variants: product.variants.map((variant) =>
              variant.id === variantId
                ? { ...variant, available: variant.available + quantityChange }
                : variant,
            ),
          },
      );
      return { before };
    },
    onError: (_error, _change, context) => {
      for (const [key, product] of context?.before ?? []) queryClient.setQueryData(key, product);
    },
    onSuccess: (stock) => {
      queryClient.setQueryData(queryKeys.stock(variantId), stock);
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: detail }),
        queryClient.invalidateQueries({ queryKey: queryKeys.variantStock(variantId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.allLowStock() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.allStockLists() }),
      ]),
  });
}

/**
 * PUT /api/products/{id}: category, brand, status, VAT, labels, publication. Changes the product
 * (every language) and the lists (brand, status, labels).
 */
export function useUpdateProduct(productId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: ProductSettingsInput) =>
      write(() =>
        api.PUT('/api/products/{id}', {
          params: { path: { id: productId } },
          body: settings,
        }),
      ),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.productDetail(productId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.productLists() }),
      ]),
  });
}

/**
 * PUT /api/products/{id}/translations/{language}: one language's name, description and SEO texts
 * (added when missing). Changes the product in that language and the lists showing its name.
 */
export function useSaveProductTranslation(productId: string, language: Locale) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (texts: ProductTranslationInput) =>
      write(() =>
        api.PUT('/api/products/{id}/translations/{language}', {
          params: { path: { id: productId, language } },
          body: texts,
        }),
      ),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.product(productId, language) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.productLists() }),
      ]),
  });
}
