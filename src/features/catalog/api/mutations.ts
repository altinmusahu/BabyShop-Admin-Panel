import { useMutation, useQueryClient } from '@tanstack/react-query';
import { pendingApi } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import type { ProductInput, VariantInput } from '@/shared/api/pending';
import { write } from '@/shared/api/source';
import { sampleProducts } from './sample';

function sampleProduct(productId: string) {
  const product = sampleProducts.find((item) => item.id === productId);
  if (!product) throw new Error(`Unknown sample product ${productId}`);
  return product;
}

/** PUT the editor's content. Changes the product and the lists that show its name and price. */
export function useSaveProduct(productId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ProductInput) =>
      write(
        () => {
          const product = sampleProduct(productId);
          const { primaryImageId, ...fields } = input;
          Object.assign(product, fields, {
            images: product.images.map((image) => ({
              ...image,
              isPrimary: image.id === primaryImageId,
            })),
          });
        },
        () =>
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
      write(
        () => {
          sampleProduct(productId).variants.push({
            id: `var-${input.sku}`,
            ...input,
            available: 0,
            stockAlerts: 0,
          });
        },
        () =>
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
      write(
        () => {
          const product = sampleProduct(productId);
          product.images.push({
            id: `img-${String(Date.now())}`,
            url: URL.createObjectURL(file),
            tone: 'ciel',
            isPrimary: product.images.length === 0,
          });
        },
        () => {
          const form = new FormData();
          form.append('file', file);
          return pendingApi.POST('/api/admin/products/{id}/images', {
            params: { path: { id: productId } },
            body: { file: file.name },
            bodySerializer: () => form,
          });
        },
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.product(productId) }),
  });
}
