import { z } from 'zod';
import { optionalEmail, optionalText, requiredText, wholeNumber } from '@/shared/lib/validation';

export const supplierTextLimits = {
  name: 200,
  contactName: 150,
  email: 320,
  phoneNumber: 32,
  website: 512,
  vatNumber: 32,
  street: 200,
  postalCode: 16,
  city: 100,
  countryCode: 2,
  currency: 3,
  notes: 2000,
};

const nullableText = (limit: number) =>
  optionalText()
    .max(limit, 'tooLong')
    .transform((value) => value || null);

export const supplierForm = z.object({
  name: requiredText().max(supplierTextLimits.name, 'tooLong'),
  contactName: nullableText(supplierTextLimits.contactName),
  email: optionalEmail()
    .max(supplierTextLimits.email, 'tooLong')
    .transform((value) => value || null),
  phoneNumber: nullableText(supplierTextLimits.phoneNumber),
  website: nullableText(supplierTextLimits.website),
  vatNumber: nullableText(supplierTextLimits.vatNumber),
  street: nullableText(supplierTextLimits.street),
  postalCode: nullableText(supplierTextLimits.postalCode),
  city: nullableText(supplierTextLimits.city),
  countryCode: requiredText()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/, 'countryCode'),
  currency: requiredText()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, 'currencyCode'),
  paymentTermsDays: wholeNumber(),
  defaultLeadTimeDays: z
    .string()
    .trim()
    .pipe(z.union([z.literal('').transform(() => null), wholeNumber()], { error: 'integer' })),
  notes: nullableText(supplierTextLimits.notes),
});

export type SupplierInput = z.input<typeof supplierForm>;
export type SupplierValues = z.output<typeof supplierForm>;
