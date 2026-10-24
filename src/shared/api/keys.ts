import type { Locale } from '@/shared/i18n/config';

export type OrdersQuery = { view: string; page: number; pageSize: number; locale: Locale };
export type AllOrdersQuery = { status: string; start: string; end: string; page: number };
export type CustomersQuery = { segment: string; q: string; sort: string; page: number };
export type ProductsQuery = { q: string; page: number; locale: Locale };

/**
 * Every TanStack Query key in one place, so invalidations match what queries use. Anything that
 * depends on who is signed in starts with `session`, so signing out clears it in one call.
 */
export const queryKeys = {
  session: () => ['session'] as const,
  me: () => ['session', 'me'] as const,

  counts: () => ['counts'] as const,
  /** Prefix: the dashboard figures in every language. */
  dashboards: () => ['dashboard'] as const,
  dashboard: (locale: Locale) => ['dashboard', locale] as const,
  /** Under the dashboard prefix: shipping an order refreshes it with the other figures. */
  salesByDay: (day: string) => ['dashboard', 'sales', day] as const,
  lowStock: (locale: Locale) => ['low-stock', locale] as const,

  /** Prefix: every orders list, whatever the tab or page. */
  orderLists: () => ['orders', 'list'] as const,
  orders: (query: OrdersQuery) => ['orders', 'list', query] as const,
  orderTabs: () => ['orders', 'tabs'] as const,
  /** Every order, by status and creation day (`/api/orders/all_orders`). */
  allOrders: (query: AllOrdersQuery) => ['orders', 'all', query] as const,
  /** Prefix: the order in every language. */
  orderDetail: (orderId: string) => ['orders', 'detail', orderId] as const,
  order: (orderId: string, locale: Locale) => ['orders', 'detail', orderId, locale] as const,

  /** Prefix: every products list. */
  productLists: () => ['products', 'list'] as const,
  products: (query: ProductsQuery) => ['products', 'list', query] as const,
  product: (productId: string) => ['products', 'detail', productId] as const,
  /** Prefix: every category list, for the editor and the categories screen, in every language. */
  allCategories: () => ['categories'] as const,
  categories: (locale: Locale) => ['categories', locale] as const,
  /** `/api/categories?language=`: one language's translations, for the categories screen. */
  categoryTranslations: (locale: Locale) => ['categories', 'translations', locale] as const,
  brands: () => ['brands'] as const,
  ageRanges: (locale: Locale) => ['age-ranges', locale] as const,

  customers: (query: CustomersQuery) => ['customers', 'list', query] as const,
};
