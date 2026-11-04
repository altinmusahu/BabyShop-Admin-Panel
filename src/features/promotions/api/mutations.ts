import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import type { components } from '@/shared/api/schema';
import { write } from '@/shared/api/source';

export type NewCoupon = components['schemas']['CreateCouponRequestDto'];
/** `EditCouponRequestDto`: every field of a new code, plus its id. */
export type CouponChanges = components['schemas']['EditCouponRequestDto'];

/**
 * POST /api/coupons (Staff). The API upper-cases the code and refuses one already used (400).
 * Changes the promo code list only.
 */
export function useCreateCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (coupon: NewCoupon) => write(() => api.POST('/api/coupons', { body: coupon })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.coupons() }),
  });
}

/** PUT /api/coupons/edit-coupon (Staff), the id in the body. Changes the promo code list only. */
export function useUpdateCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (coupon: CouponChanges) =>
      write(() => api.PUT('/api/coupons/edit-coupon', { body: coupon })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.coupons() }),
  });
}

/**
 * DELETE /api/coupons/delete-coupon?id= (Staff). Only offered for a code nobody has used: the
 * database keeps a used code for its orders. Changes the promo code list only.
 */
export function useDeleteCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      write(() => api.DELETE('/api/coupons/delete-coupon', { params: { query: { id } } })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.coupons() }),
  });
}
