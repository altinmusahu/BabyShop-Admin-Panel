import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, pendingApi } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import type { CategoryTranslationInput, ProductInput, VariantInput } from '@/shared/api/pending';
import { write } from '@/shared/api/source';

/** PUT the editor's content. Changes the product and the lists that show its name and price. */
export function useSaveProduct(productId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ProductInput) =>
      write(() =>
        pendingApi.PUT('/api/admin/products/{id}', {
          params: { path: { id: productId } },
          body: input,
        }),
      ),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.product(productId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.productLists() }),
      ]),
  });
}

/** "+ Ajouter une taille": a new variant, which the lists count. */
export function useAddVariant(productId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: VariantInput) =>
      write(() =>
        pendingApi.POST('/api/admin/products/{id}/variants', {
          params: { path: { id: productId } },
          body: input,
        }),
      ),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.product(productId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.productLists() }),
      ]),
  });
}

/** "+ Ajouter une photo": uploads the file (multipart). Only the product shows photos. */
export function useAddImage(productId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) =>
      write(() => {
        const form = new FormData();
        form.append('file', file);
        return pendingApi.POST('/api/admin/products/{id}/images', {
          params: { path: { id: productId } },
          body: { file: file.name },
          bodySerializer: () => form,
        });
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.product(productId) }),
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

/** PUT one language of a category. Changes the category lists only. */
export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CategoryTranslationInput) =>
      write(() => pendingApi.PUT('/api/categories/edit-category', { body: input })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.allCategories() }),
  });
}

/** DELETE the category: the API removes it in every language. Changes the category lists only. */
export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (categoryId: string) =>
      write(() =>
        pendingApi.DELETE('/api/categories/delete-category', {
          params: { query: { categoryId } },
        }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.allCategories() }),
  });
}

export type NewBrand = { name: string; slug: string; logo: File | null };

/**
 * POST /api/brands as multipart/form-data (Name, Slug, logo). The API stores the logo, lower-cases
 * the slug and refuses one already taken (400).
 */
export function useCreateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ name, slug, logo }: NewBrand) =>
      write(() => {
        const form = new FormData();
        form.append('Name', name);
        form.append('Slug', slug);
        if (logo) form.append('logo', logo);
        return api.POST('/api/brands', { body: { name, slug }, bodySerializer: () => form });
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.brands() }),
  });
}
