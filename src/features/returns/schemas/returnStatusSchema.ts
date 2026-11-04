import { z } from 'zod';
import { optionalChfAmount, optionalText } from '@/shared/lib/validation';
import type { ReturnStatusChange } from '../api/mutations';
import { returnStatuses } from '../api/schemas';

/**
 * The next step of a return: its status, and optionally the amount granted (CHF, typed by staff:
 * the browser never works it out) and a note for the team.
 */
export const returnStatusSchema = z.object({
  status: z.enum(returnStatuses),
  approvedAmount: optionalChfAmount(),
  staffNote: optionalText().max(1000, { error: 'tooLong' }),
});

export type ReturnStatusFormInput = z.input<typeof returnStatusSchema>;
export type ReturnStatusValues = z.output<typeof returnStatusSchema>;

/** Empty fields are sent as null: the API then keeps the amount and the note it has. */
export function toStatusChange(values: ReturnStatusValues): ReturnStatusChange {
  return {
    status: values.status,
    approvedAmount: values.approvedAmount,
    staffNote: values.staffNote || null,
  };
}
