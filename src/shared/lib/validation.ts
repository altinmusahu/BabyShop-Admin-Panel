import { z } from 'zod';
import type { FormMessageKey } from './formMessages';

/**
 * Field validators shared by the form schemas in features. Error messages are `forms.*` keys
 * (see formMessages.ts).
 */
const message = (key: FormMessageKey) => ({ error: key });

export const requiredText = () => z.string().trim().min(1, message('required'));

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

/** An http(s) address that may stay empty (→ null). */
export const optionalUrl = () =>
  optionalText()
    .refine((value) => value === '' || /^https?:\/\/\S+$/.test(value), message('url'))
    .transform((value) => (value === '' ? null : value));

/** `BB-BODY-LC-50`: capitals, digits and dashes. */
export const sku = () => requiredText().regex(/^[A-Z0-9]+(?:-[A-Z0-9]+)*$/, message('sku'));
