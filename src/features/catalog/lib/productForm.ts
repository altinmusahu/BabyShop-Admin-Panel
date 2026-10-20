import type { ProductInput } from '@/shared/api/pending';
import { locales, type Locale } from '@/shared/i18n/config';
import type { ProductDetail } from '../api/schemas';
import type { ProductFormInput, ProductFormValues } from '../schemas/productSchema';

/** `24.9` → `24.90`, as typed in the price field. */
const toAmountText = (amount: number | null) => (amount === null ? '' : amount.toFixed(2));

/** The API's product → what the editor's fields hold. */
export function toFormInput(product: ProductDetail): ProductFormInput {
  const translation = (locale: Locale) => {
    const value = product.translations[locale];
    return {
      name: value?.name ?? '',
      description: value?.description ?? '',
      metaTitle: value?.metaTitle ?? '',
    };
  };

  return {
    status: product.status,
    categoryId: product.categoryId,
    translations: {
      fr: translation('fr'),
      de: translation('de'),
      en: translation('en'),
      it: translation('it'),
    },
    price: toAmountText(product.price),
    compareAtPrice: toAmountText(product.compareAtPrice),
    ageRangeIds: product.ageRangeIds,
    tags: product.tags,
    slug: product.slug,
    primaryImageId: product.images.find((image) => image.isPrimary)?.id ?? null,
  };
}

/** The editor's values → the PUT body. A language without a name stays untranslated (`null`). */
export function toProductInput(values: ProductFormValues): ProductInput {
  const translations: ProductInput['translations'] = {};
  for (const locale of locales) {
    const { name, description, metaTitle } = values.translations[locale];
    translations[locale] = name
      ? { name, description: description || null, metaTitle: metaTitle || null }
      : null;
  }
  return { ...values, translations };
}

/** Whether a language still needs translating, for the language chips. */
export function isTranslated(translation: { name: string } | undefined): boolean {
  return Boolean(translation?.name.trim());
}
