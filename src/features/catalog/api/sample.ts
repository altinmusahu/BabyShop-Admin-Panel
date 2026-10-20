import type { Locale } from '@/shared/i18n/config';
import type { z } from 'zod';
import type { productDetailSchema } from './schemas';

type SampleProduct = z.input<typeof productDetailSchema>;
type Localized = Record<Locale, string>;

/**
 * Built-in sample catalog (`VITE_SAMPLE_DATA=true`). Kept in memory, so saving in the editor
 * changes what the lists show until the page reloads.
 */
const categories: { id: string; label: Localized; parent: Localized | null }[] = [
  {
    id: 'cat-bodies',
    label: { fr: 'Bodies', de: 'Bodys', en: 'Bodysuits', it: 'Body' },
    parent: { fr: 'Vêtements', de: 'Kleidung', en: 'Clothing', it: 'Abbigliamento' },
  },
  {
    id: 'cat-sleep',
    label: { fr: 'Gigoteuses', de: 'Schlafsäcke', en: 'Sleeping bags', it: 'Sacchi nanna' },
    parent: { fr: 'Sommeil', de: 'Schlafen', en: 'Sleep', it: 'Nanna' },
  },
  {
    id: 'cat-meal',
    label: { fr: 'Repas', de: 'Essen', en: 'Mealtime', it: 'Pappa' },
    parent: null,
  },
];

const months: Localized = { fr: 'mois', de: 'Monate', en: 'months', it: 'mesi' };

export function sampleAgeRanges(locale: Locale) {
  return [
    { id: 'age-0-3', label: `0–3 ${months[locale]}` },
    { id: 'age-3-6', label: `3–6 ${months[locale]}` },
    { id: 'age-6-12', label: '6–12' },
    { id: 'age-12-24', label: '12–24' },
  ];
}

export function sampleCategories(locale: Locale) {
  return categories.map((category) => ({
    id: category.id,
    label: category.label[locale],
    parent: category.parent?.[locale] ?? null,
  }));
}

const variant = (size: string, color: string, sku: string, available: number, alerts = 0) => ({
  id: `var-${sku}`,
  size,
  color,
  sku,
  price: 24.9,
  available,
  stockAlerts: alerts,
});

export const sampleProducts: SampleProduct[] = [
  {
    id: 'prd-body-croise',
    status: 'Active',
    categoryId: 'cat-bodies',
    translations: {
      fr: {
        name: 'Body croisé en coton bio',
        description:
          'Body à manches longues en jersey de coton bio, coupe croisée pour un habillage tout en douceur.',
        metaTitle: 'Body croisé en coton bio pour bébé | babyin',
      },
      de: null,
      en: null,
      it: null,
    },
    price: 24.9,
    compareAtPrice: null,
    vatRate: 0.026,
    ageRangeIds: ['age-0-3', 'age-3-6'],
    tags: ['Coton bio', 'GOTS', 'Idée cadeau'],
    slug: '/body-croise-coton-bio',
    images: [
      { id: 'img-1', url: null, tone: 'peche', isPrimary: true },
      { id: 'img-2', url: null, tone: 'soleil', isPrimary: false },
    ],
    variants: [
      variant('50/56', 'Lait & cœur', 'BB-BODY-LC-50', 4),
      variant('62', 'Lait & cœur', 'BB-BODY-LC-62', 26),
      variant('68', 'Lait & cœur', 'BB-BODY-LC-68', 18),
      variant('74', 'Lait & cœur', 'BB-BODY-LC-74', 0, 9),
      variant('50/56', 'Soleil', 'BB-BODY-SO-50', 12),
    ],
  },
  {
    id: 'prd-gigoteuse-lune',
    status: 'Active',
    categoryId: 'cat-sleep',
    translations: {
      fr: { name: 'Gigoteuse Lune', description: null, metaTitle: null },
      de: { name: 'Schlafsack Mond', description: null, metaTitle: null },
      en: null,
      it: null,
    },
    price: 69,
    compareAtPrice: 79,
    vatRate: 0.081,
    ageRangeIds: ['age-0-3', 'age-3-6', 'age-6-12'],
    tags: ['TOG 2.5'],
    slug: '/gigoteuse-lune',
    images: [{ id: 'img-3', url: null, tone: 'ciel', isPrimary: true }],
    variants: [
      { ...variant('60 cm', 'Nuit', 'BB-GIG-LU-60', 3), price: 69 },
      { ...variant('70 cm', 'Nuit', 'BB-GIG-LU-70', 14), price: 69 },
    ],
  },
  {
    id: 'prd-bavoir',
    status: 'Draft',
    categoryId: 'cat-meal',
    translations: {
      fr: { name: 'Bavoirs bandana (lot de 3)', description: null, metaTitle: null },
      de: null,
      en: null,
      it: null,
    },
    price: 19.9,
    compareAtPrice: null,
    vatRate: 0.081,
    ageRangeIds: ['age-3-6', 'age-6-12', 'age-12-24'],
    tags: [],
    slug: '/bavoirs-bandana',
    images: [],
    variants: [],
  },
];

export function sampleProductList(locale: Locale) {
  const labels = sampleCategories(locale);
  return sampleProducts.map((product) => ({
    id: product.id,
    name: product.translations[locale]?.name ?? product.translations.fr?.name ?? null,
    categoryLabel: labels.find((category) => category.id === product.categoryId)?.label ?? '',
    status: product.status,
    fromPrice: product.variants.length > 0 ? product.price : null,
    variantCount: product.variants.length,
    available: product.variants.reduce((sum, item) => sum + item.available, 0),
  }));
}
