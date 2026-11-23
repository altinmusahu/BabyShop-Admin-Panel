import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { api } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { read, write } from '@/shared/api/source';
import type { SupplierValues } from '../schemas/supplierForm';

const suppliersSchema = z.array(
  z.object({
    id: z.string(),
    name: z.string(),
    email: z.string().nullish(),
    countryCode: z.string(),
    currency: z.string(),
    isActive: z.boolean(),
  }),
);

export const supplierList = () =>
  queryOptions({
    queryKey: queryKeys.suppliers(),
    queryFn: ({ signal }) => read(suppliersSchema, () => api.GET('/api/suppliers', { signal })),
  });

export function useCreateSupplier() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: SupplierValues) => write(() => api.POST('/api/suppliers', { body })),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.suppliers() }),
  });
}
