import { z } from 'zod';

export const discountTypes = ['Percentage', 'FixedAmount'] as const;
export type DiscountType = (typeof discountTypes)[number];

/** `CouponResponseDto`, one row of `GET /api/coupons`. Amounts in CHF. */
export const couponSchema = z.object({
  id: z.string(),
  code: z.string(),
  description: z.string().nullable(),
  discountType: z.enum(discountTypes),
  /** A percentage (0–100) or a CHF amount, depending on `discountType`. */
  value: z.number(),
  minOrderAmount: z.number().nullable(),
  maxDiscountAmount: z.number().nullable(),
  categoryId: z.string().nullable(),
  maxRedemptions: z.number().int().nullable(),
  maxRedemptionsPerCustomer: z.number().int().nullable(),
  redemptionCount: z.number().int(),
  firstOrderOnly: z.boolean(),
  startsAt: z.string().nullable(),
  endsAt: z.string().nullable(),
  isActive: z.boolean(),
});

export const couponsSchema = z.array(couponSchema);

export type Coupon = z.output<typeof couponSchema>;
