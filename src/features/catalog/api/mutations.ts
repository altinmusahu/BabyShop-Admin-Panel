import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, pendingApi } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import type { components } from '@/shared/api/schema';
import { read, write } from '@/shared/api/source';
import { createdSchema } from './schemas';

type Schemas = components['schemas'];
export type NewProduct = Schemas['CreateProductRequestDto'];
export type NewVariant = Schemas['CreateProductVariantRequestDto'];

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
        return pendingApi.POST('/api/products/{id}/images', {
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
