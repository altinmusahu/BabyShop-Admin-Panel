import { z } from 'zod';
import type { Locale } from '@/shared/i18n/config';
import type { NewCategoryTranslation } from '../api/mutations';
import {
  editTranslationsSchema,
  emptyTranslations,
  toTranslations,
  translationsFor,
  translationsSchema,
} from './translationsSchema';

/** A new category: its texts in the four languages, French required. */
export const categorySchema = z.object({ translations: translationsSchema });

export type CategoryFormInput = z.input<typeof categorySchema>;
export type CategoryValues = z.output<typeof categorySchema>;

/** Editing one language of a category: only that language is checked and sent. */
export function editCategorySchema(locale: Locale) {
  return z.object({ translations: editTranslationsSchema(locale) });
}

/** The edit form, filled with one language of the category. */
export function categoryFormFor(
  locale: Locale,
  texts: Parameters<typeof translationsFor>[1],
): CategoryFormInput {
  return { translations: translationsFor(locale, texts) };
}

export const emptyCategory: CategoryFormInput = { translations: emptyTranslations };

/** The POST body: one entry per language that has a name. */
export function toCategoryTranslations(values: CategoryValues): NewCategoryTranslation[] {
  return toTranslations(values.translations);
}
