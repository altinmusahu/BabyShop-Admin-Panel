import { z } from 'zod';
import type { ProductSettingsInput, ProductTranslationInput } from '@/shared/api/pending';
import type { Locale } from '@/shared/i18n/config';
import { shopDay } from '@/shared/lib/dates';
import { chfAmount, optionalText, requiredText } from '@/shared/lib/validation';
import type { NewProduct, NewVariant } from '../api/mutations';
import type { ProductDetail, ProductStatus } from '../api/schemas';
import { imageFile, PRODUCT_IMAGE_MAX_MB } from '../lib/imageFile';
import {
  editTranslationsSchema,
  emptyTranslations,
  toTranslations,
  translationsFor,
  translationsSchema,
  type TranslationsInput,
} from './translationsSchema';

/** `8.1` or `8,1` → 8.1: a percentage from 0 to 99.99, as the API stores VAT. */
const percent = () =>
  requiredText()
    .transform((value) => value.replace(',', '.'))
    .refine((value) => /^\d{1,2}(?:\.\d{1,2})?$/.test(value), { error: 'percent' })
    .transform(Number);

/** Whole grams; may stay empty (→ null). */
const optionalGrams = () =>
  optionalText()
    .refine((value) => value === '' || /^\d{1,6}$/.test(value), { error: 'integer' })
    .transform((value) => (value === '' ? null : Number(value)));

const shortText = () => optionalText().max(50, { error: 'tooLong' });

/** Where the product belongs and how it is sold: the same fields to create and to edit. */
export const productSettingsSchema = z.object({
  categoryId: requiredText(),
  brandId: requiredText(),
  /** One of `productStatuses`; an other status the API holds is kept as it is. */
  status: requiredText(),
  vatRate: percent(),
  isOrganic: z.boolean(),
  isFeatured: z.boolean(),
  /** `2026-11-01`; empty for none. */
  publishedAt: optionalText(),
});

export type ProductSettingsFormInput = z.input<typeof productSettingsSchema>;
export type ProductSettingsValues = z.output<typeof productSettingsSchema>;

/** A new product: its settings and its texts in the four languages. */
export const productSchema = productSettingsSchema.extend({ translations: translationsSchema });

export type ProductFormInput = z.input<typeof productSchema>;
export type ProductValues = z.output<typeof productSchema>;

/** Swiss standard VAT rate in 2026; the reduced 2.6 % applies to some goods. */
export const emptyProduct: ProductFormInput = {
  categoryId: '',
  brandId: '',
  status: 'Draft' satisfies ProductStatus,
  vatRate: '8.1',
  isOrganic: false,
  isFeatured: false,
  publishedAt: '',
  translations: emptyTranslations satisfies TranslationsInput,
};

/** A publication day starts at midnight in the browser's (the shop's) time. */
const toPublishedAt = (day: string) => (day ? new Date(`${day}T00:00`).toISOString() : null);

/** The POST body. */
export function toNewProduct(values: ProductValues): NewProduct {
  const { translations, publishedAt, ...product } = values;
  return {
    ...product,
    publishedAt: toPublishedAt(publishedAt),
    translations: toTranslations(translations),
  };
}

/** The settings form, filled with the product as saved. */
export function settingsFormFor(product: ProductDetail): ProductSettingsFormInput {
  return {
    categoryId: product.categoryId,
    brandId: product.brandId,
    status: product.status,
    vatRate: String(product.vatRate),
    isOrganic: product.isOrganic,
    isFeatured: product.isFeatured,
    publishedAt: product.publishedAt ? shopDay(product.publishedAt) : '',
  };
}

/** The PUT body of the settings. */
export function toProductSettings(values: ProductSettingsValues): ProductSettingsInput {
  return { ...values, publishedAt: toPublishedAt(values.publishedAt) };
}

/** Editing one language of the product: same fields as the categories, only that language checked. */
export function productTextsSchema(locale: Locale) {
  return z.object({ translations: editTranslationsSchema(locale) });
}

export type ProductTextsFormInput = z.input<ReturnType<typeof productTextsSchema>>;
export type ProductTextsValues = z.output<ReturnType<typeof productTextsSchema>>;

/** The texts form, filled with the product in that language (empty when not translated yet). */
export function textsFormFor(locale: Locale, product: ProductDetail): ProductTextsFormInput {
  return { translations: translationsFor(locale, { ...product, name: product.name ?? '' }) };
}

/** The PUT body of one language; empty texts travel as null. */
export function toProductTranslation(
  values: ProductTextsValues,
  locale: Locale,
): ProductTranslationInput {
  const { name, description, metaTitle, metaDescription } = values.translations[locale];
  return {
    name,
    description: description || null,
    metaTitle: metaTitle || null,
    metaDescription: metaDescription || null,
  };
}

/** A new variant: a unique barcode, its size/colour/age, and its price (CHF, VAT included). */
export const variantSchema = z.object({
  barcode: requiredText().max(64, { error: 'tooLong' }),
  size: shortText(),
  color: shortText(),
  ageRangeId: optionalText(),
  price: chfAmount(),
  weightGrams: optionalGrams(),
});

export type VariantFormInput = z.input<typeof variantSchema>;
export type VariantValues = z.output<typeof variantSchema>;

export const emptyVariant: VariantFormInput = {
  barcode: '',
  size: '',
  color: '',
  ageRangeId: '',
  price: '',
  weightGrams: '',
};

/** The POST body; a new variant comes after the existing ones. */
export function toNewVariant(values: VariantValues, sortOrder: number): NewVariant {
  return {
    barcode: values.barcode,
    size: values.size || null,
    color: values.color || null,
    ageRangeId: values.ageRangeId || null,
    price: values.price,
    weightGrams: values.weightGrams,
    sortOrder,
  };
}

/** A new image: the variant it shows, whether it is the main one, and the file (5 MB at most). */
export const imageSchema = z.object({
  productVariantId: requiredText(),
  isPrimary: z.boolean(),
  image: imageFile(PRODUCT_IMAGE_MAX_MB).refine((file) => file !== null, { error: 'required' }),
});

export type ImageFormInput = z.input<typeof imageSchema>;
export type ImageValues = z.output<typeof imageSchema>;
