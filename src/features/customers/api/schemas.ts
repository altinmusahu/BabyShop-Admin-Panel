import { z } from 'zod';
import { locales } from '@/shared/i18n/config';

export const customerSegments = ['tous', 'attendent', 'liste', 'newsletter'] as const;
export type CustomerSegment = (typeof customerSegments)[number];

/** Columns the API can sort by. */
export const customerSorts = ['name', 'orders', 'spent'] as const;

/** Where the family is: expecting (due date), a baby of N months, or buying gifts. */
export const stageSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('due'), dueDate: z.string() }),
  z.object({ kind: z.literal('baby'), months: z.number().int() }),
  z.object({ kind: z.literal('gift') }),
]);
export type Stage = z.output<typeof stageSchema>;

export const customerSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  postalCode: z.string(),
  city: z.string(),
  stage: stageSchema,
  orderCount: z.number().int(),
  totalSpent: z.number(),
  /** Share of the birth list already offered (`0.62`), `null` without a list. */
  birthListProgress: z.number().min(0).max(1).nullable(),
  language: z.enum(locales),
});

export const customerPageSchema = z.object({
  items: z.array(customerSchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  totalCount: z.number().int(),
});

export type Customer = z.output<typeof customerSchema>;
