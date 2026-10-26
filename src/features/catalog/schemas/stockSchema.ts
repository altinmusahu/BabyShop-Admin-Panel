import { z } from 'zod';
import { optionalText, requiredText } from '@/shared/lib/validation';
import type { StockChange } from '../api/mutations';
import type { StockMovementType } from '../api/schemas';

/** Add (delivery, return), remove (damaged, lost) or count: set what is really on the shelf. */
export const stockModes = ['add', 'remove', 'count'] as const;
export type StockMode = (typeof stockModes)[number];

/** Reasons staff choose per mode. Sales come from orders, never from this form. */
export const stockReasons: Record<StockMode, readonly StockMovementType[]> = {
  add: ['PurchaseReceived', 'Return', 'Adjustment'],
  remove: ['Damaged', 'Adjustment'],
  count: ['Adjustment'],
};

const wholeNumber = () =>
  requiredText()
    .refine((value) => /^\d{1,6}$/.test(value), { error: 'integer' })
    .transform(Number);

/** The adjustment form, checked against what is on hand now. */
export function stockFormSchema(onHand: number) {
  return z
    .object({
      mode: z.enum(stockModes),
      quantity: wholeNumber(),
      reason: z.enum(['PurchaseReceived', 'Sale', 'Return', 'Adjustment', 'Damaged']),
      note: optionalText().max(500, { error: 'tooLong' }),
    })
    .superRefine(({ mode, quantity }, ctx) => {
      const issue = (message: string) => {
        ctx.addIssue({ code: 'custom', path: ['quantity'], message });
      };
      if (mode !== 'count' && quantity === 0) issue('positive');
      if (mode === 'remove' && quantity > onHand) issue('notEnoughStock');
      if (mode === 'count' && quantity === onHand) issue('noChange');
    });
}

export type StockFormInput = z.input<ReturnType<typeof stockFormSchema>>;
export type StockFormValues = z.output<ReturnType<typeof stockFormSchema>>;

export const emptyStockForm: StockFormInput = {
  mode: 'add',
  quantity: '',
  reason: 'PurchaseReceived',
  note: '',
};

/** The change sent to the API: a count becomes the difference with what is on hand. */
export function stockChangeOf(values: StockFormValues, onHand: number): StockChange {
  const quantityChange =
    values.mode === 'add'
      ? values.quantity
      : values.mode === 'remove'
        ? -values.quantity
        : values.quantity - onHand;
  return {
    quantityChange,
    type: values.mode === 'count' ? 'Adjustment' : values.reason,
    note: values.note || null,
  };
}
