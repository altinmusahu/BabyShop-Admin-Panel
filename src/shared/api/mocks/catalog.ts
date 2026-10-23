import type { ProductInput, VariantInput } from '../pending';
import { mock, notFound, paginate } from './router';

/** TEMPORARY mock data for the catalogue. Delete this file to call the real API. */

type Locale = 'fr' | 'de' | 'en' | 'it';
type Translation = { name: string; description: string | null; metaTitle: string | null };

const TONES = ['peche', 'soleil', 'menthe', 'ciel'] as const;

const categories = [
  { id: 'c-1', label: 'Vêtements', parent: null },
  { id: 'c-2', label: 'Bodies', parent: 'Vêtements' },
  { id: 'c-3', label: 'Bonnets', parent: 'Vêtements' },
  { id: 'c-4', label: 'Sommeil', parent: null },
  { id: 'c-5', label: 'Jouets', parent: null },
];

const ageRanges = [
  { id: 'a-1', label: 'Naissance' },
  { id: 'a-2', label: '0–3 mois' },
  { id: 'a-3', label: '3–6 mois' },
  { id: 'a-4', label: '6–12 mois' },
];

/** fr, de, en, it names; `null` = not translated yet. */
const SEED: [string, (string | null)[], number, string[]][] = [
  [
    'c-2',
    ['Body en coton bio', 'Bio-Baumwollbody', 'Organic cotton bodysuit', 'Body in cotone bio'],
    24.9,
    ['56', '62', '68'],
  ],
  [
    'c-4',
    ['Gigoteuse 2.5 TOG', 'Schlafsack 2.5 TOG', 'Sleeping bag 2.5 TOG', 'Sacco nanna 2.5 TOG'],
    59.0,
    ['0–6 mois', '6–18 mois'],
  ],
  ['c-5', ['Doudou lapin', 'Kuschelhase', 'Bunny comforter', null], 34.9, ['Unique']],
  [
    'c-3',
    ['Bonnet tricoté', 'Strickmütze', 'Knitted hat', 'Cuffia a maglia'],
    19.5,
    ['1–3 mois', '3–6 mois'],
  ],
  ['c-2', ['Body manches longues', 'Langarmbody', null, null], 27.5, ['56', '62']],
  [
    'c-4',
    ['Lange en mousseline', 'Musselintuch', 'Muslin swaddle', 'Telo in mussola'],
    22.0,
    ['120×120'],
  ],
  ['c-5', ['Hochet en bois', 'Holzrassel', 'Wooden rattle', 'Sonaglio in legno'], 18.0, []],
];

const products = SEED.map(([categoryId, names, price, sizes], index) => {
  const id = `p-${String(index + 1)}`;
  const translations = Object.fromEntries(
    (['fr', 'de', 'en', 'it'] as const).map((locale, i) => {
      const name = names[i] ?? null;
      return [locale, name && { name, description: null, metaTitle: null }];
    }),
  ) as Record<Locale, Translation | null>;

  return {
    id,
    status: index === 4 ? 'Draft' : index === 6 ? 'Archived' : 'Active',
    categoryId,
    translations,
    price,
    compareAtPrice: index === 1 ? 69.0 : null,
    vatRate: 0.081,
    ageRangeIds: ['a-1', 'a-2'],
    tags: index % 2 === 0 ? ['bio', 'cadeau'] : ['nouveau'],
    slug: (names[0] ?? id).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    images: [{ id: `${id}-img-1`, url: null, tone: TONES[index % 4] ?? 'peche', isPrimary: true }],
    variants: sizes.map((size, v) => ({
      id: `v-${String(index + 1)}0${String(v + 1)}`,
      size,
      color: 'Écru',
      sku: `BB-${String(index + 1)}-${String(v + 1)}`,
      price,
      available: (index * 3 + v * 5) % 14,
      stockAlerts: v === 0 ? index % 3 : 0,
    })),
  };
});

const find = (id: string | undefined) => products.find((product) => product.id === id);

mock('GET', '/api/admin/products', ({ query }) => {
  const language = (query.get('language') ?? 'fr') as Locale;
  const search = query.get('q')?.toLowerCase() ?? '';
  const items = products
    .map((product) => ({
      id: product.id,
      name: product.translations[language]?.name ?? null,
      categoryLabel: categories.find((c) => c.id === product.categoryId)?.label ?? '',
      status: product.status,
      fromPrice: product.variants.length ? Math.min(...product.variants.map((v) => v.price)) : null,
      variantCount: product.variants.length,
      available: product.variants.reduce((sum, v) => sum + v.available, 0),
    }))
    .filter((item) => !search || (item.name?.toLowerCase().includes(search) ?? false));
  return paginate(items, query);
});

mock('GET', '/api/admin/products/{id}', ({ path }) => find(path.id) ?? notFound());

mock('PUT', '/api/admin/products/{id}', ({ path, body }) => {
  const product = find(path.id);
  if (!product) return notFound();
  const { primaryImageId, ...input } = body as ProductInput;
  Object.assign(product, input);
  for (const image of product.images) image.isPrimary = image.id === primaryImageId;
  return undefined;
});

mock('POST', '/api/admin/products/{id}/variants', ({ path, body }) => {
  const product = find(path.id);
  if (!product) return notFound();
  const variant = {
    id: crypto.randomUUID(),
    ...(body as VariantInput),
    available: 0,
    stockAlerts: 0,
  };
  product.variants.push(variant);
  return variant;
});

mock('POST', '/api/admin/products/{id}/images', ({ path }) => {
  const product = find(path.id);
  if (!product) return notFound();
  const tone = TONES[product.images.length % 4] ?? 'peche';
  const image = { id: crypto.randomUUID(), url: null, tone, isPrimary: false };
  product.images.push(image);
  return image;
});

mock('GET', '/api/admin/categories', () => categories);
mock('GET', '/api/admin/age-ranges', () => ageRanges);
