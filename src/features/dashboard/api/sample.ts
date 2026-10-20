const DAY_MS = 86_400_000;
const WEEK_SALES = [612, 780, 540, 893, 1105, 998, 1284];

/** Built-in sample figures (`VITE_SAMPLE_DATA=true`), dated so the last bar is always today. */
export function sampleDashboard() {
  const today = Date.now();
  return {
    salesToday: 1284,
    salesTrend: 0.12,
    ordersToday: 23,
    ordersToPrepare: 5,
    averageBasket: 55.8,
    averageBasketDays: 30,
    activeBirthLists: 148,
    newBirthListsThisWeek: 12,
    lastSevenDays: WEEK_SALES.map((sales, index) => ({
      date: new Date(today - (WEEK_SALES.length - 1 - index) * DAY_MS).toISOString(),
      sales,
    })),
  };
}

export const sampleLowStock = [
  {
    variantId: 'var-BB-GIG-LU-60',
    productId: 'prd-gigoteuse-lune',
    productName: 'Gigoteuse Lune',
    variantLabel: '60 cm',
    available: 3,
    stockAlerts: 0,
  },
  {
    variantId: 'var-BB-BODY-LC-50',
    productId: 'prd-body-croise',
    productName: 'Body croisé',
    variantLabel: '50/56',
    available: 4,
    stockAlerts: 0,
  },
  {
    variantId: 'var-BB-BODY-LC-74',
    productId: 'prd-body-croise',
    productName: 'Body croisé',
    variantLabel: '74',
    available: 0,
    stockAlerts: 9,
  },
];

export const sampleCounts = { stockAlerts: 3, returnsToHandle: 1 };
