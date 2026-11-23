import { z } from 'zod';
import { locales } from '@/shared/i18n/config';
import { email, optionalText, requiredText } from '@/shared/lib/validation';

/** The Select cannot hold an empty value: this one stands for "no supplier". */
export const noSupplier = 'none';

export const userForm = z.object({
  firstName: requiredText().max(100, 'tooLong'),
  lastName: requiredText().max(100, 'tooLong'),
  email: email(),
  phoneNumber: optionalText()
    .max(32, 'tooLong')
    .transform((value) => value || null),
  preferredLanguage: z.enum(locales),
  supplierId: z.string().transform((value) => (value === noSupplier ? null : value)),
});

export type UserInput = z.input<typeof userForm>;
export type UserValues = z.output<typeof userForm>;

/** The first password of an account created here: first name then last name, without spaces. */
export function initialPassword(firstName: string, lastName: string): string {
  return `${firstName}${lastName}`.replace(/\s+/g, '');
}
