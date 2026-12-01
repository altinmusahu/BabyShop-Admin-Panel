import { isStaffRole, type StaffRole } from '@/shared/api/session';
import type { Me } from '../api/schemas';

/**
 * Who uses the back office, for navigation and route guards:
 * - `admin`: everything;
 * - `staff`: the shop team, everything but users and settings;
 * - `supplier`: a Staff account tied to a supplier, its own products, orders, stock, returns and
 *   users only.
 */
export type Audience = 'admin' | 'staff' | 'supplier';

export type Session = {
  userId: string;
  role: StaffRole;
  supplierId: string | null;
  audience: Audience;
};

/** The session of the cookie's owner, or `null` for a customer (never let in here). */
export function toSession(me: Me): Session | null {
  if (!isStaffRole(me.role)) return null;
  const audience: Audience = me.role === 'Admin' ? 'admin' : me.supplierId ? 'supplier' : 'staff';
  return { userId: me.id, role: me.role, supplierId: me.supplierId, audience };
}
