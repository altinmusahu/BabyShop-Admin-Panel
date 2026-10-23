import { mock } from './router';

/** TEMPORARY mock data for the dashboard. Delete this file to call the real API. */

const DAY_MS = 86_400_000;
const DAILY_SALES = [842.4, 1190.0, 655.8, 1432.6, 978.3, 1510.9, 1284.5];

mock('GET', '/api/admin/dashboard', () => ({
  salesToday: 1284.5,
  salesTrend: 0.12,
  ordersToday: 17,
  ordersToPrepare: 6,
  averageBasket: 75.55,
  averageBasketDays: 30,
  activeBirthLists: 42,
  newBirthListsThisWeek: 5,
  lastSevenDays: DAILY_SALES.map((sales, index) => ({
    date: new Date(Date.now() - (DAILY_SALES.length - 1 - index) * DAY_MS)
      .toISOString()
      .slice(0, 10),
    sales,
  })),
}));

mock('GET', '/api/admin/stock/low', () => [
  {
    variantId: 'v-101',
    productId: 'p-1',
    productName: 'Body en coton bio',
    variantLabel: '56 · Écru',
    available: 1,
    stockAlerts: 4,
  },
  {
    variantId: 'v-203',
    productId: 'p-2',
    productName: 'Gigoteuse 2.5 TOG',
    variantLabel: '0–6 mois · Sauge',
    available: 0,
    stockAlerts: 6,
  },
  {
    variantId: 'v-402',
    productId: 'p-4',
    productName: 'Bonnet tricoté',
    variantLabel: '1–3 mois · Rose poudré',
    available: 2,
    stockAlerts: 1,
  },
  {
    variantId: 'v-601',
    productId: 'p-6',
    productName: 'Lange en mousseline',
    variantLabel: '120×120 · Ciel',
    available: 3,
    stockAlerts: 0,
  },
]);

mock('GET', '/api/admin/counts', () => ({ stockAlerts: 11, returnsToHandle: 2 }));
