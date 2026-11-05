import { z } from 'zod';
import {
  iban,
  ideNumber,
  optionalEmail,
  optionalText,
  percentage,
  requiredText,
  wholeNumber,
} from '@/shared/lib/validation';
import { accountingProviders, vatMethods, type VatSettings } from '../api/schemas';
import { numberText } from './formValues';

/** "TVA & factures": registration, rates, invoices and the export to the accountant. */
export const vatFormSchema = z.object({
  registered: z.boolean(),
  vatNumber: ideNumber(),
  method: z.enum(vatMethods),
  normalRate: percentage(),
  reducedRate: percentage(),
  invoiceNumberFormat: requiredText().max(30, { error: 'tooLong' }),
  invoiceFooter: optionalText().pipe(z.string().max(120, { error: 'tooLong' })),
  qrInvoice: z.boolean(),
  qrIban: iban(),
  accounting: z.enum(accountingProviders),
  accountantEmail: optionalEmail(),
  retentionYears: wholeNumber(),
});

export type VatFormInput = z.input<typeof vatFormSchema>;
export type VatFormValues = z.output<typeof vatFormSchema>;

export const toVatForm = (settings: VatSettings): VatFormInput => ({
  registered: settings.registered,
  vatNumber: settings.vatNumber,
  method: settings.method,
  normalRate: numberText(settings.normalRate),
  reducedRate: numberText(settings.reducedRate),
  invoiceNumberFormat: settings.invoiceNumberFormat,
  invoiceFooter: settings.invoiceFooter,
  qrInvoice: settings.qrInvoice,
  qrIban: settings.qrIban,
  accounting: settings.accounting,
  accountantEmail: settings.accountantEmail,
  retentionYears: String(settings.retentionYears),
});
