import type { TeamRole } from '../api/schemas';

/** `note`: part of it only (stock only, address only, read only). */
export type Right = 'yes' | 'no' | { note: 'stock' | 'address' | 'read' };

export type RightKey = 'orders' | 'returns' | 'products' | 'customers' | 'sales' | 'settings';

/**
 * What each role can see and do, as "Rôles & droits" explains it. The API enforces the rights;
 * this table only describes them.
 */
export const rightsByRole: { right: RightKey; roles: Record<TeamRole, Right> }[] = [
  {
    right: 'orders',
    roles: { Owner: 'yes', Admin: 'yes', Preparation: 'yes', Support: 'yes', Accounting: 'no' },
  },
  {
    right: 'returns',
    roles: { Owner: 'yes', Admin: 'yes', Preparation: 'no', Support: 'yes', Accounting: 'no' },
  },
  {
    right: 'products',
    roles: {
      Owner: 'yes',
      Admin: 'yes',
      Preparation: { note: 'stock' },
      Support: 'no',
      Accounting: 'no',
    },
  },
  {
    right: 'customers',
    roles: {
      Owner: 'yes',
      Admin: 'yes',
      Preparation: { note: 'address' },
      Support: 'yes',
      Accounting: 'no',
    },
  },
  {
    right: 'sales',
    roles: {
      Owner: 'yes',
      Admin: 'yes',
      Preparation: 'no',
      Support: 'no',
      Accounting: { note: 'read' },
    },
  },
  {
    right: 'settings',
    roles: { Owner: 'yes', Admin: 'no', Preparation: 'no', Support: 'no', Accounting: 'no' },
  },
];
