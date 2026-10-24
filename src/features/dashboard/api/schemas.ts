import { z } from 'zod';

/** Figures of the day, all computed by the API (amounts VAT included). */
export const dashboardSchema = z.object({
  salesToday: z.number(),
  /** Change against the same weekday last week: `0.12` = +12 %. */
  salesTrend: z.number(),
  ordersToday: z.number().int(),
  ordersToPrepare: z.number().int(),
  averageBasket: z.number(),
  averageBasketDays: z.number().int(),
  activeBirthLists: z.number().int(),
  newBirthListsThisWeek: z.number().int(),
  /** Oldest first; the last day is today. */
  lastSevenDays: z.array(z.object({ date: z.string(), sales: z.number() })),
});

/**
 * `/api/orders/get-total-by-day`: CHF of the paid orders that day, VAT included. `null` (or an
 * empty body) when nothing was sold.
 */
export const salesByDaySchema = z
  .number()
  .nullish()
  .transform((total) => total ?? null);

export const lowStockSchema = z.array(
  z.object({
    variantId: z.string(),
    productId: z.string(),
    productName: z.string(),
    variantLabel: z.string(),
    available: z.number().int(),
    stockAlerts: z.number().int(),
  }),
);

/** Badges of the navigation besides orders: stock alerts and returns to handle. */
export const countsSchema = z.object({
  stockAlerts: z.number().int(),
  returnsToHandle: z.number().int(),
});

export type Dashboard = z.output<typeof dashboardSchema>;
export type LowStockItem = z.output<typeof lowStockSchema>[number];
