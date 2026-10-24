import { z } from 'zod';
import { locales, type Locale } from '@/shared/i18n/config';
import { optionalText, requiredText } from '@/shared/lib/validation';
import type { NewCategoryTranslation } from '../api/mutations';

const tooLong = { error: 'tooLong' } as const;

const translation = z.object({
  name: optionalText().max(100, tooLong),
  description: optionalText().max(1000, tooLong),
  metaTitle: optionalText().max(70, tooLong),
  metaDescription: optionalText().max(160, tooLong),
});

/** Another language may stay empty; once anything is written in it, it needs a name. */
const otherLanguage = translation.superRefine((value, ctx) => {
  const started = value.description || value.metaTitle || value.metaDescription;
  if (started && !value.name) ctx.addIssue({ code: 'custom', path: ['name'], message: 'required' });
});

const named = translation.extend({ name: requiredText().max(100, tooLong) });

/** French is the reference language: its name is required. */
export const categorySchema = z.object({
  translations: z.object({ fr: named, de: otherLanguage, en: otherLanguage, it: otherLanguage }),
});

export type CategoryFormInput = z.input<typeof categorySchema>;
export type CategoryValues = z.output<typeof categorySchema>;

/**
 * Editing one language of a category: same form, same fields, only that language is checked
 * (and needs a name). The others stay empty and are not sent.
 */
export function editCategorySchema(locale: Locale) {
  const check = (code: Locale) => (code === locale ? named : translation);
  return z.object({
    translations: z.object({ fr: check('fr'), de: check('de'), en: check('en'), it: check('it') }),
  });
}

type CategoryTexts = {
  name: string;
  description: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
};

/** The edit form, filled with one language of the category. */
export function categoryFormFor(locale: Locale, texts: CategoryTexts): CategoryFormInput {
  return {
    translations: {
      ...emptyCategory.translations,
      [locale]: {
        name: texts.name,
        description: texts.description ?? '',
        metaTitle: texts.metaTitle ?? '',
        metaDescription: texts.metaDescription ?? '',
      },
    },
  };
}

const emptyTranslation = { name: '', description: '', metaTitle: '', metaDescription: '' };

export const emptyCategory: CategoryFormInput = {
  translations: {
    fr: emptyTranslation,
    de: emptyTranslation,
    en: emptyTranslation,
    it: emptyTranslation,
  },
};

/** The POST body: one entry per language that has a name; empty texts travel as null. */
export function toCategoryTranslations(values: CategoryValues): NewCategoryTranslation[] {
  return locales.flatMap((language: Locale) => {
    const { name, description, metaTitle, metaDescription } = values.translations[language];
    if (!name) return [];
    return [
      {
        language,
        name,
        description: description || null,
        metaTitle: metaTitle || null,
        metaDescription: metaDescription || null,
      },
    ];
  });
}
