import { z } from 'zod';

/** Tabs of the customers list, mapped to the API's `status` filter (`tous` = no filter). */
export const customerStatusTabs = ['tous', 'actifs', 'suspendus'] as const;
export type CustomerStatusTab = (typeof customerStatusTabs)[number];

export const statusOfTab = {
  tous: undefined,
  actifs: 'Active',
  suspendus: 'Suspended',
} as const satisfies Record<CustomerStatusTab, 'Active' | 'Suspended' | undefined>;

/** Columns the API can sort by (`UserRepository.SortUsers`). */
export const customerSorts = ['name', 'email', 'created', 'lastlogin'] as const;

/** `UserListItemResponseDto`, one row of `GET /api/users`. */
export const customerSchema = z.object({
  id: z.string(),
  email: z.string(),
  emailConfirmed: z.boolean(),
  firstName: z.string(),
  lastName: z.string(),
  phoneNumber: z.string().nullable(),
  preferredLanguage: z.string(),
  role: z.enum(['Customer', 'Staff', 'Admin']),
  status: z.enum(['Active', 'Suspended']),
  marketingConsent: z.boolean(),
  createdAt: z.string(),
  lastLoginAt: z.string().nullable(),
  orderCount: z.number().int(),
  supplierName: z.string().nullable(),
});

export const customerPageSchema = z.object({
  items: z.array(customerSchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  totalCount: z.number().int(),
});

export type Customer = z.output<typeof customerSchema>;
