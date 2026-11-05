import { z } from 'zod';
import { optionalChfAmount, wholeNumber } from '@/shared/lib/validation';
import { captureModes, paymentMethodKinds, type PaymentsSettings } from '../api/schemas';
import { amountText } from './formValues';

/** "Paiements": test mode, methods and their order, when money is taken, refunds. */
export const paymentsFormSchema = z.object({
  testMode: z.boolean(),
  /** In the order shown at checkout. */
  methods: z.array(z.object({ kind: z.enum(paymentMethodKinds), enabled: z.boolean() })),
  capture: z.enum(captureModes),
  autoCancelUnpaid: z.boolean(),
  refundOnReceipt: z.boolean(),
  offerVoucher: z.boolean(),
  manualReviewAbove: optionalChfAmount(),
  refundDelayDays: wholeNumber(),
});

export type PaymentsFormInput = z.input<typeof paymentsFormSchema>;
export type PaymentsFormValues = z.output<typeof paymentsFormSchema>;

export const toPaymentsForm = (settings: PaymentsSettings): PaymentsFormInput => ({
  testMode: settings.testMode,
  methods: settings.methods.map(({ kind, enabled }) => ({ kind, enabled })),
  capture: settings.capture,
  autoCancelUnpaid: settings.autoCancelUnpaid,
  refundOnReceipt: settings.refundOnReceipt,
  offerVoucher: settings.offerVoucher,
  manualReviewAbove: amountText(settings.manualReviewAbove),
  refundDelayDays: String(settings.refundDelayDays),
});
