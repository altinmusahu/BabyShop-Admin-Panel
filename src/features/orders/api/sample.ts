import type { z } from 'zod';
import type { orderDetailSchema, OrderView } from './schemas';

type SampleOrder = z.input<typeof orderDetailSchema>;

const HOUR_MS = 3_600_000;

/** Yesterday at `hh:mm`, so the sample always reads as the orders to prepare today. */
function yesterdayAt(time: string, daysBack = 1): string {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  const date = new Date(Date.now() - daysBack * 24 * HOUR_MS);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

/** Fields most sample orders share; a fresh object each time, so notes are never shared. */
function base(): Pick<
  SampleOrder,
  'street' | 'couponCode' | 'freeShipping' | 'notes' | 'tags' | 'fulfillment'
> {
  return {
    street: 'Rue de l’Exemple 1',
    couponCode: null,
    freeShipping: false,
    notes: [],
    tags: [],
    fulfillment: 'ToPrepare',
  };
}

const toPrepare: SampleOrder[] = [
  {
    ...base(),
    id: 'ord-10248',
    orderNumber: 10248,
    placedAt: yesterdayAt('21:14'),
    firstName: 'Sara',
    lastName: 'Meier',
    email: 'sara.meier@exemple.ch',
    street: 'Rue du Marché 12',
    postalCode: '1003',
    city: 'Lausanne',
    itemCount: 3,
    shippingMethod: 'Priority',
    paymentMethod: 'Twint',
    grandTotal: 100.98,
    items: [
      { id: 'it-1', productName: 'Body croisé', variantLabel: '50/56 · Lait', quantity: 2 },
      { id: 'it-2', productName: 'Gigoteuse Lune', variantLabel: '60 cm', quantity: 1 },
    ],
    couponCode: 'BIENVENUE',
    freeShipping: true,
  },
  {
    ...base(),
    id: 'ord-10247',
    orderNumber: 10247,
    placedAt: yesterdayAt('18:02'),
    firstName: 'Léa',
    lastName: 'Rochat',
    email: 'lea.rochat@exemple.ch',
    postalCode: '1205',
    city: 'Genève',
    itemCount: 1,
    shippingMethod: 'Maternity',
    paymentMethod: 'Card',
    grandTotal: 98,
    tags: ['Gift'],
    items: [{ id: 'it-3', productName: 'Coffret naissance', variantLabel: 'Lait', quantity: 1 }],
  },
  {
    ...base(),
    id: 'ord-10246',
    orderNumber: 10246,
    placedAt: yesterdayAt('15:47'),
    firstName: 'Nina',
    lastName: 'Bovet',
    email: 'nina.bovet@exemple.ch',
    postalCode: '1700',
    city: 'Fribourg',
    itemCount: 4,
    shippingMethod: 'Economy',
    paymentMethod: 'Twint',
    grandTotal: 76.4,
    items: [{ id: 'it-4', productName: 'Bavoirs bandana', variantLabel: 'Lot de 3', quantity: 4 }],
  },
  {
    ...base(),
    id: 'ord-10245',
    orderNumber: 10245,
    placedAt: yesterdayAt('11:20'),
    firstName: 'Chloé',
    lastName: 'Favre',
    email: 'chloe.favre@exemple.ch',
    postalCode: '1950',
    city: 'Sion',
    itemCount: 2,
    shippingMethod: 'PickupPoint',
    paymentMethod: 'Invoice',
    grandTotal: 41.8,
    items: [{ id: 'it-5', productName: 'Body croisé', variantLabel: '62 · Soleil', quantity: 2 }],
  },
  {
    ...base(),
    id: 'ord-10244',
    orderNumber: 10244,
    placedAt: yesterdayAt('09:05'),
    firstName: 'Mia',
    lastName: 'Huber',
    email: 'mia.huber@exemple.ch',
    postalCode: '3011',
    city: 'Bern',
    itemCount: 2,
    shippingMethod: 'Priority',
    paymentMethod: 'Card',
    grandTotal: 54,
    tags: ['BirthList'],
    items: [{ id: 'it-6', productName: 'Hochet lapin', variantLabel: 'Menthe', quantity: 2 }],
  },
];

const cities = ['Zürich', 'Bern', 'Lugano', 'Neuchâtel', 'Basel', 'Luzern'] as const;

/** Older orders for the other tabs: 18 shipped, 6 delivered, 1 returned. */
const history: SampleOrder[] = Array.from({ length: 25 }, (_, index) => ({
  ...base(),
  id: `ord-${String(10243 - index)}`,
  orderNumber: 10243 - index,
  placedAt: yesterdayAt('10:30', 2 + Math.floor(index / 3)),
  firstName: 'Client',
  lastName: String(index + 1),
  email: `client${String(index + 1)}@exemple.ch`,
  postalCode: '8001',
  city: cities[index % cities.length] ?? 'Zürich',
  itemCount: 1 + (index % 3),
  shippingMethod: index % 2 ? 'Economy' : 'Priority',
  paymentMethod: index % 3 ? 'Twint' : 'Card',
  grandTotal: 39.9 + index * 4.5,
  fulfillment: index < 18 ? 'Shipped' : index < 24 ? 'Delivered' : 'Returned',
  items: [
    { id: `it-h${String(index)}`, productName: 'Body croisé', variantLabel: '68', quantity: 1 },
  ],
}));

/** In memory: marking an order as shipped moves it to the other tab until the page reloads. */
export const sampleOrders: SampleOrder[] = [...toPrepare, ...history];

const inView: Record<OrderView, (order: SampleOrder) => boolean> = {
  'a-preparer': (order) => order.fulfillment === 'ToPrepare',
  expediees: (order) => order.fulfillment === 'Shipped',
  livrees: (order) => order.fulfillment === 'Delivered',
  retours: (order) => order.fulfillment === 'Returned',
  toutes: () => true,
};

export function sampleOrdersIn(view: OrderView): SampleOrder[] {
  return sampleOrders.filter(inView[view]);
}

export function sampleOrderTabs(): { view: OrderView; count: number | null }[] {
  const count = (view: OrderView) => sampleOrdersIn(view).length;
  return [
    { view: 'a-preparer', count: count('a-preparer') },
    { view: 'expediees', count: count('expediees') },
    { view: 'livrees', count: null },
    { view: 'retours', count: count('retours') },
    { view: 'toutes', count: null },
  ];
}
