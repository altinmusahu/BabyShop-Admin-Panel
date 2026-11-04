import type { StatusTone } from '@/shared/ui';
import type { Coupon } from '../api/schemas';

export type CouponState = 'active' | 'scheduled' | 'expired' | 'usedUp' | 'inactive';

/**
 * What a code's status pill says, from the dates and the counts the API gives (display only: the
 * API alone decides whether a basket gets the discount).
 */
export function couponState(coupon: Coupon, now = new Date()): CouponState {
  if (!coupon.isActive) return 'inactive';
  if (coupon.endsAt && new Date(coupon.endsAt) <= now) return 'expired';
  if (coupon.maxRedemptions !== null && coupon.redemptionCount >= coupon.maxRedemptions) {
    return 'usedUp';
  }
  if (coupon.startsAt && new Date(coupon.startsAt) > now) return 'scheduled';
  return 'active';
}

export const couponStateTone: Record<CouponState, StatusTone> = {
  active: 'menthe',
  scheduled: 'ciel',
  expired: 'neutral',
  usedUp: 'soleil',
  inactive: 'neutral',
};
