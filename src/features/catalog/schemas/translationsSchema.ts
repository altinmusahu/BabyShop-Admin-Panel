import type { FieldErrors } from 'react-hook-form';
import { z } from 'zod';
import { locales, type Locale } from '@/shared/i18n/config';
import { optionalText, requiredText } from '@/shared/lib/validation';

/**
 * The texts of a category or a product in the four shop languages: name, description and the two
 * SEO texts. French is the reference: its name is required.
 */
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

export const translationsSchema = z.object({
  fr: named,
  de: otherLanguage,
  en: otherLanguage,
  it: otherLanguage,
});

export type TranslationsInput = z.input<typeof translationsSchema>;
export type TranslationsValues = z.output<typeof translationsSchema>;

/** Editing one language: only that one is checked (and needs a name); the others are not sent. */
export function editTranslationsSchema(locale: Locale) {
  const check = (code: Locale) => (code === locale ? named : translation);
  return z.object({ fr: check('fr'), de: check('de'), en: check('en'), it: check('it') });
}

const emptyTranslation = { name: '', description: '', metaTitle: '', metaDescription: '' };

export const emptyTranslations: TranslationsInput = {
  fr: emptyTranslation,
  de: emptyTranslation,
  en: emptyTranslation,
  it: emptyTranslation,
};

type Texts = {
  name: string;
  description: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
};

/** The form filled with one language's texts, the others empty. */
export function translationsFor(locale: Locale, texts: Texts): TranslationsInput {
  return {
    ...emptyTranslations,
    [locale]: {
      name: texts.name,
      description: texts.description ?? '',
      metaTitle: texts.metaTitle ?? '',
      metaDescription: texts.metaDescription ?? '',
    },
  };
}

export type NewTranslation = Texts & { language: string };

/** The request body: one entry per language that has a name; empty texts travel as null. */
export function toTranslations(values: TranslationsValues): NewTranslation[] {
  return locales.flatMap((language) => {
    const { name, description, metaTitle, metaDescription } = values[language];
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

const FIELDS = ['name', 'description', 'metaTitle', 'metaDescription'] as const;

/**
 * Only one language is on screen at a time: where the first error is, so the form can show that
 * language and focus the field.
 */
export function firstTranslationError(
  errors: FieldErrors<{ translations: TranslationsInput }>,
): { locale: Locale; field: (typeof FIELDS)[number] } | null {
  const locale = locales.find((code) => errors.translations?.[code]);
  if (!locale) return null;
  const field = FIELDS.find((name) => errors.translations?.[locale]?.[name]) ?? 'name';
  return { locale, field };
}
