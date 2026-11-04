import { z } from 'zod';
import { shopDay } from '@/shared/lib/dates';
import { optionalChfAmount, optionalText, requiredText } from '@/shared/lib/validation';
import type { NewCoupon } from '../api/mutations';
import { discountTypes, type Coupon } from '../api/schemas';

/** Category select: no category = the code applies to the whole basket. */
export const ALL_CATEGORIES = 'all';

/** `10`, `12.5`, `24,90`: the discount, a percentage or CHF depending on the type. */
const discountValue = () =>
  requiredText()
    .transform((value) => value.replace(',', '.'))
    .refine((value) => /^\d{1,6}(?:\.\d{1,2})?$/.test(value), { error: 'amount' })
    .transform(Number)
    .refine((value) => value > 0, { error: 'positive' });

/** A limit typed as text: empty = no limit (null), otherwise a whole number from 1. */
const optionalLimit = () =>
  optionalText()
    .refine((value) => value === '' || /^\d{1,6}$/.test(value), { error: 'integer' })
    .transform((value) => (value === '' ? null : Number(value)))
    .refine((value) => value === null || value > 0, { error: 'positive' });

/** `YYYY-MM-DD` from a date input, or empty. */
const optionalDay = () => optionalText();

/** A new promo code (`CreateCouponRequestDto`). */
export const couponSchema = z
  .object({
    code: requiredText()
      .max(50, { error: 'tooLong' })
      .regex(/^[A-Za-z0-9_-]+$/, { error: 'couponCode' })
      .transform((value) => value.toUpperCase()),
    description: optionalText().max(200, { error: 'tooLong' }),
    discountType: z.enum(discountTypes),
    value: discountValue(),
    minOrderAmount: optionalChfAmount(),
    maxDiscountAmount: optionalChfAmount(),
    categoryId: z.string(),
    maxRedemptions: optionalLimit(),
    maxRedemptionsPerCustomer: optionalLimit(),
    firstOrderOnly: z.boolean(),
    startsAt: optionalDay(),
    endsAt: optionalDay(),
  })
  .superRefine((coupon, ctx) => {
    if (coupon.discountType === 'Percentage' && coupon.value > 100) {
      ctx.addIssue({ code: 'custom', path: ['value'], message: 'percentMax' });
    }
    if (coupon.startsAt && coupon.endsAt && coupon.endsAt < coupon.startsAt) {
      ctx.addIssue({ code: 'custom', path: ['endsAt'], message: 'dateOrder' });
    }
  });

export type CouponFormInput = z.input<typeof couponSchema>;
export type CouponValues = z.output<typeof couponSchema>;

export const emptyCoupon: CouponFormInput = {
  code: '',
  description: '',
  discountType: 'Percentage',
  value: '',
  minOrderAmount: '',
  maxDiscountAmount: '',
  categoryId: ALL_CATEGORIES,
  maxRedemptions: '',
  maxRedemptionsPerCustomer: '',
  firstOrderOnly: false,
  startsAt: '',
  endsAt: '',
};

/** The form filled with a code from the list, for "Modifier". */
export function couponFormFor(coupon: Coupon): CouponFormInput {
  const text = (value: number | null) => (value === null ? '' : String(value));
  return {
    code: coupon.code,
    description: coupon.description ?? '',
    discountType: coupon.discountType,
    value: String(coupon.value),
    minOrderAmount: text(coupon.minOrderAmount),
    maxDiscountAmount: text(coupon.maxDiscountAmount),
    categoryId: coupon.categoryId ?? ALL_CATEGORIES,
    maxRedemptions: text(coupon.maxRedemptions),
    maxRedemptionsPerCustomer: text(coupon.maxRedemptionsPerCustomer),
    firstOrderOnly: coupon.firstOrderOnly,
    startsAt: coupon.startsAt ? shopDay(coupon.startsAt) : '',
    endsAt: coupon.endsAt ? shopDay(coupon.endsAt) : '',
  };
}

/** The first day from midnight, the last day until its end (browser time, as for products). */
const dayStart = (day: string) => (day ? new Date(`${day}T00:00`).toISOString() : null);
const dayEnd = (day: string) => (day ? new Date(`${day}T23:59:59`).toISOString() : null);

/** The form's values as the API takes them. A cap on the discount only means something in %. */
export function toNewCoupon(values: CouponValues): NewCoupon {
  return {
    code: values.code,
    description: values.description || null,
    discountType: values.discountType,
    value: values.value,
    minOrderAmount: values.minOrderAmount,
    maxDiscountAmount: values.discountType === 'Percentage' ? values.maxDiscountAmount : null,
    categoryId: values.categoryId === ALL_CATEGORIES ? null : values.categoryId,
    maxRedemptions: values.maxRedemptions,
    maxRedemptionsPerCustomer: values.maxRedemptionsPerCustomer,
    firstOrderOnly: values.firstOrderOnly,
    startsAt: dayStart(values.startsAt),
    endsAt: dayEnd(values.endsAt),
  };
}
