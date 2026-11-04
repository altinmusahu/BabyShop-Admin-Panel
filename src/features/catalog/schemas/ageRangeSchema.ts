import { z } from 'zod';
import { optionalText, requiredText } from '@/shared/lib/validation';
import type { AgeRange } from '../api/schemas';

/** Months typed as text (`0`, `36`): a whole number up to 999. */
const months = () =>
  requiredText()
    .refine((value) => /^\d{1,3}$/.test(value), { error: 'integer' })
    .transform(Number);

/** A free text that may stay empty: `null` for the API. */
const optionalLabel = () =>
  optionalText()
    .max(100, { error: 'tooLong' })
    .transform((value) => (value === '' ? null : value));

/** A new age range (`CreateAgeRangeRequestDto`). The upper bound may not be under the lower one. */
export const ageRangeSchema = z
  .object({
    code: requiredText().max(50, { error: 'tooLong' }),
    label: optionalLabel(),
    minMonths: months(),
    maxMonths: months(),
    sizeLabel: optionalLabel(),
    sortOrder: months(),
  })
  .refine((range) => range.maxMonths >= range.minMonths, {
    error: 'ageOrder',
    path: ['maxMonths'],
  });

export type AgeRangeFormInput = z.input<typeof ageRangeSchema>;
export type AgeRangeValues = z.output<typeof ageRangeSchema>;

/** The form filled with a range from the list, for "Modifier". */
export function ageRangeFormFor(age: AgeRange): AgeRangeFormInput {
  return {
    code: age.code,
    label: age.label ?? '',
    minMonths: String(age.minMonths),
    maxMonths: String(age.maxMonths),
    sizeLabel: age.sizeLabel ?? '',
    sortOrder: String(age.sortOrder),
  };
}

/** An empty form; `sortOrder` comes next after the ranges already listed. */
export function emptyAgeRange(sortOrder: number): AgeRangeFormInput {
  return {
    code: '',
    label: '',
    minMonths: '',
    maxMonths: '',
    sizeLabel: '',
    sortOrder: String(sortOrder),
  };
}
