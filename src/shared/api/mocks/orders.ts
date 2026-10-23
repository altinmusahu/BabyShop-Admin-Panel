import { mock, notFound, paginate } from './router';

/** TEMPORARY mock data for the orders. Delete this file to call the real API. */

type Fulfillment = 'ToPrepare' | 'Shipped' | 'Delivered' | 'Returned';
type Note = { id: string; text: string; createdAt: string };

const HOUR_MS = 3_600_000;
const PEOPLE = [
  ['Léa', 'Favre', 'Lausanne', '1003', 'Rue de Bourg 12'],
  ['Noah', 'Müller', 'Zürich', '8001', 'Bahnhofstrasse 40'],
  ['Chiara', 'Rossi', 'Lugano', '6900', 'Via Nassa 5'],
  ['Emma', 'Meier', 'Bern', '3011', 'Kramgasse 18'],
  ['Louis', 'Rochat', 'Genève', '1204', 'Rue du Rhône 61'],
  ['Mia', 'Keller', 'Basel', '4051', 'Steinenvorstadt 9'],
  ['Luca', 'Bianchi', 'Bellinzona', '6500', 'Viale Stazione 3'],
  ['Zoé', 'Bonvin', 'Sion', '1950', 'Rue de Lausanne 25'],
] as const;
const ITEMS = [
  ['Body en coton bio', '56 · Écru', 24.9],
  ['Gigoteuse 2.5 TOG', '0–6 mois · Sauge', 59.0],
  ['Bonnet tricoté', '1–3 mois · Rose poudré', 19.5],
  ['Lange en mousseline', '120×120 · Ciel', 22.0],
  ['Doudou lapin', 'Unique · Beige', 34.9],
] as const;
const SHIPPING = ['Priority', 'Economy', 'Maternity', 'PickupPoint'] as const;
const PAYMENT = ['Twint', 'Card', 'Invoice'] as const;
const FULFILLMENT: Fulfillment[] = ['ToPrepare', 'Shipped', 'Delivered', 'Delivered', 'Returned'];

const pick = <T>(list: readonly T[], index: number): T => list[index % list.length] as T;

const orders = Array.from({ length: 46 }, (_, index) => {
  const [firstName, lastName, city, postalCode, street] = pick(PEOPLE, index);
  const items = Array.from({ length: (index % 3) + 1 }, (_, line) => {
    const [productName, variantLabel] = pick(ITEMS, index + line);
    return {
      id: `ol-${String(index)}-${String(line)}`,
      productName,
      variantLabel,
      quantity: (line % 2) + 1,
    };
  });
  const subtotal = items.reduce(
    (sum, item, line) => sum + pick(ITEMS, index + line)[2] * item.quantity,
    0,
  );
  const freeShipping = subtotal >= 80;
  const tags = [index % 5 === 0 && 'Gift', index % 7 === 0 && 'BirthList'].filter(Boolean);

  return {
    id: `o-${String(index + 1)}`,
    orderNumber: 10_480 - index,
    placedAt: new Date(Date.now() - index * 7 * HOUR_MS).toISOString(),
    firstName,
    lastName,
    city,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    shippingMethod: pick(SHIPPING, index),
    paymentMethod: pick(PAYMENT, index),
    fulfillment: index < 6 ? 'ToPrepare' : pick(FULFILLMENT, index),
    grandTotal: Math.round((subtotal + (freeShipping ? 0 : 7.9)) * 100) / 100,
    tags,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.ch`,
    street,
    postalCode,
    items,
    couponCode: index % 6 === 0 ? 'BIENVENUE10' : null,
    freeShipping,
    notes: [] as Note[],
  };
});

const VIEWS: Record<string, Fulfillment | null> = {
  'a-preparer': 'ToPrepare',
  expediees: 'Shipped',
  livrees: 'Delivered',
  retours: 'Returned',
  toutes: null,
};

const count = (fulfillment: Fulfillment) =>
  orders.filter((order) => order.fulfillment === fulfillment).length;

/** The list answers without the detail fields (address, lines, notes). */
const listItem = (order: (typeof orders)[number]) => ({
  id: order.id,
  orderNumber: order.orderNumber,
  placedAt: order.placedAt,
  firstName: order.firstName,
  lastName: order.lastName,
  city: order.city,
  itemCount: order.itemCount,
  shippingMethod: order.shippingMethod,
  paymentMethod: order.paymentMethod,
  fulfillment: order.fulfillment,
  grandTotal: order.grandTotal,
  tags: order.tags,
});

const find = (id: string | undefined) => orders.find((order) => order.id === id);

mock('GET', '/api/admin/orders', ({ query }) => {
  const fulfillment = VIEWS[query.get('view') ?? 'toutes'] ?? null;
  const matching = orders.filter((order) => !fulfillment || order.fulfillment === fulfillment);
  return paginate(matching.map(listItem), query);
});

mock('GET', '/api/admin/orders/tabs', () => [
  { view: 'a-preparer', count: count('ToPrepare') },
  { view: 'expediees', count: count('Shipped') },
  { view: 'livrees', count: null },
  { view: 'retours', count: count('Returned') },
  { view: 'toutes', count: null },
]);

mock('GET', '/api/admin/orders/{id}', ({ path }) => find(path.id) ?? notFound());

mock('POST', '/api/admin/orders/{id}/shipped', ({ path }) => {
  const order = find(path.id);
  if (order) order.fulfillment = 'Shipped';
});

mock('POST', '/api/admin/orders/{id}/notes', ({ path, body }) => {
  const order = find(path.id);
  const text = (body as { text?: string } | undefined)?.text ?? '';
  order?.notes.push({ id: crypto.randomUUID(), text, createdAt: new Date().toISOString() });
});

mock('POST', '/api/admin/orders/labels', () => undefined);
mock('POST', '/api/admin/orders/delivery-notes', () => undefined);
