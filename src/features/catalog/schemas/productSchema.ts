import { z } from 'zod';
import { chfAmount, optionalText, requiredText } from '@/shared/lib/validation';
import type { NewProduct, NewVariant } from '../api/mutations';
import { productStatuses } from '../api/schemas';
import { imageFile, PRODUCT_IMAGE_MAX_MB } from '../lib/imageFile';
import {
  emptyTranslations,
  toTranslations,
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

/** A new product: where it belongs, how it is sold, and its texts in the four languages. */
export const productSchema = z.object({
  categoryId: requiredText(),
  brandId: requiredText(),
  status: z.enum(productStatuses),
  vatRate: percent(),
  isOrganic: z.boolean(),
  isFeatured: z.boolean(),
  /** `2026-11-01`; empty for none. */
  publishedAt: optionalText(),
  translations: translationsSchema,
});

export type ProductFormInput = z.input<typeof productSchema>;
export type ProductValues = z.output<typeof productSchema>;

/** Swiss standard VAT rate in 2026; the reduced 2.6 % applies to some goods. */
export const emptyProduct: ProductFormInput = {
  categoryId: '',
  brandId: '',
  status: 'Draft',
  vatRate: '8.1',
  isOrganic: false,
  isFeatured: false,
  publishedAt: '',
  translations: emptyTranslations satisfies TranslationsInput,
};

/** The POST body. A publication day starts at midnight in the browser's (the shop's) time. */
export function toNewProduct(values: ProductValues): NewProduct {
  const { translations, publishedAt, ...product } = values;
  return {
    ...product,
    publishedAt: publishedAt ? new Date(`${publishedAt}T00:00`).toISOString() : null,
    translations: toTranslations(translations),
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
