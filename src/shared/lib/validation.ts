import { z } from 'zod';
import type { FormMessageKey } from './formMessages';

/**
 * Field validators shared by the form schemas in features. Error messages are `forms.*` keys
 * (see formMessages.ts).
 */
const message = (key: FormMessageKey) => ({ error: key });

export const requiredText = () => z.string().trim().min(1, message('required'));

/** A password someone chooses: kept as typed (no trim), 8 to 128 characters. */
export const newPassword = () =>
  z
    .string()
    .min(1, message('required'))
    .min(8, message('passwordLength'))
    .max(128, message('tooLong'));

/** Free text that may stay empty. */
export const optionalText = () => z.string().trim();

export const email = () => requiredText().pipe(z.email(message('email')));

/** A CHF amount typed as `24.90`, `24,90` or `24` → `24.9`. */
export const chfAmount = () =>
  requiredText()
    .transform((value) => value.replace(',', '.'))
    .refine((value) => /^\d{1,6}(?:\.\d{1,2})?$/.test(value), message('amount'))
    .transform(Number);

/** Same as `chfAmount`, but may stay empty (→ null). */
export const optionalChfAmount = () =>
  optionalText()
    .transform((value) => value.replace(',', '.'))
    .refine((value) => value === '' || /^\d{1,6}(?:\.\d{1,2})?$/.test(value), message('amount'))
    .transform((value) => (value === '' ? null : Number(value)));

/** The product's address in the shop: `/body-croise-coton-bio`. */
export const slug = () => requiredText().regex(/^\/[a-z0-9]+(?:-[a-z0-9]+)*$/, message('slug'));

/** `pure-baby`: lower case, digits and dashes, no slash (a brand's address part). */
export const handle = () => requiredText().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, message('handle'));

/** `BB-BODY-LC-50`: capitals, digits and dashes. */
export const sku = () => requiredText().regex(/^[A-Z0-9]+(?:-[A-Z0-9]+)*$/, message('sku'));

/** A whole number typed as `30` → 30 (days, hours, characters). */
export const wholeNumber = () =>
  requiredText()
    .refine((value) => /^\d{1,6}$/.test(value), message('integer'))
    .transform(Number);

/** `8.1` or `8,1` → 8.1: a percentage from 0 to 99.99. */
export const percentage = () =>
  requiredText()
    .transform((value) => value.replace(',', '.'))
    .refine((value) => /^\d{1,2}(?:\.\d{1,2})?$/.test(value), message('percent'))
    .transform(Number);

/** `0.6` or `0,6` → 0.6: a weight or another decimal above zero. */
export const decimal = () =>
  requiredText()
    .transform((value) => value.replace(',', '.'))
    .refine(
      (value) => /^\d{1,4}(?:\.\d{1,3})?$/.test(value) && Number(value) > 0,
      message('positive'),
    )
    .transform(Number);

/** Swiss company number (IDE/UID) `CHE-123.456.789`, optionally followed by TVA, MWST or IVA. */
export const ideNumber = () =>
  optionalText().refine(
    (value) => value === '' || /^CHE-\d{3}\.\d{3}\.\d{3}(?: (?:TVA|MWST|IVA))?$/.test(value),
    message('ide'),
  );

/** Swiss postal code: four digits, may stay empty. */
export const postalCode = () =>
  optionalText().refine((value) => value === '' || /^\d{4}$/.test(value), message('postalCode'));

/** A Swiss or Liechtenstein IBAN, spaces allowed, may stay empty. */
export const iban = () =>
  optionalText().refine(
    (value) => value === '' || /^(?:CH|LI)\d{2}[0-9A-Z]{17}$/.test(value.replace(/\s/g, '')),
    message('iban'),
  );

/** An e-mail address that may stay empty. */
export const optionalEmail = () =>
  optionalText().refine(
    (value) => value === '' || z.email().safeParse(value).success,
    message('email'),
  );
