import type { Locale } from '@/shared/i18n/config';
import type { components } from './schema';

export type OrdersQuery = { view: string; page: number; pageSize: number; locale: Locale };
/** `status` empty for every status. */
export type AllOrdersQuery = {
  status: components['schemas']['OrderStatus'] | '';
  start: string;
  end: string;
  page: number;
};
/** `status`: the tab (`tous`, `actifs`, `suspendus`). */
export type CustomersQuery = {
  status: 'tous' | 'actifs' | 'suspendus';
  q: string;
  sort: string;
  page: number;
};
/** `status`: a `ReturnStatus`, or empty for every return. */
export type ReturnsQuery = {
  status: components['schemas']['ReturnStatus'] | '';
  q: string;
  page: number;
};
export type StockListQuery = {
  view: string;
  q: string;
  sort: string;
  page: number;
  locale: Locale;
};
/** `categoryId` empty for every category. */
export type ProductsQuery = { categoryId: string; page: number; locale: Locale };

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
  /** Prefix: the low-stock list in every language. */
  allLowStock: () => ['low-stock'] as const,
  lowStock: (locale: Locale) => ['low-stock', locale] as const,

  /** Prefix: every orders list, whatever the tab or page. */
  orderLists: () => ['orders', 'list'] as const,
  orders: (query: OrdersQuery) => ['orders', 'list', query] as const,
  orderTabs: () => ['orders', 'tabs'] as const,
  /** `/api/orders/get-number-order`: the orders badge of the navigation. */
  ordersToPrepare: () => ['orders', 'to-prepare'] as const,
  /** Every order, by status and creation day (`/api/orders/all_orders`). */
  allOrders: (query: AllOrdersQuery) => ['orders', 'all', query] as const,
  /** Prefix: the order in every language. */
  orderDetail: (orderId: string) => ['orders', 'detail', orderId] as const,
  order: (orderId: string, locale: Locale) => ['orders', 'detail', orderId, locale] as const,

  /** Prefix: every products list. */
  productLists: () => ['products', 'list'] as const,
  products: (query: ProductsQuery) => ['products', 'list', query] as const,
  /** Prefix: every product's details, in every language. */
  allProductDetails: () => ['products', 'detail'] as const,
  /** Prefix: the product in every language. */
  productDetail: (productId: string) => ['products', 'detail', productId] as const,
  product: (productId: string, locale: Locale) =>
    ['products', 'detail', productId, locale] as const,
  /** Prefix: every category list, in every language. */
  allCategories: () => ['categories'] as const,
  /** `/api/categories?language=`: one language's translations, for the categories screen. */
  categoryTranslations: (locale: Locale) => ['categories', 'translations', locale] as const,
  brands: () => ['brands'] as const,
  ageRanges: () => ['age-ranges'] as const,
  /** Prefix: every page of the Stock screen. */
  allStockLists: () => ['stock-list'] as const,
  stockList: (query: StockListQuery) => ['stock-list', query] as const,
  /** Prefix: a variant's stock and its movements. */
  variantStock: (variantId: string) => ['stock', variantId] as const,
  stock: (variantId: string) => ['stock', variantId, 'levels'] as const,
  stockMovements: (variantId: string) => ['stock', variantId, 'movements'] as const,

  coupons: () => ['coupons'] as const,

  /** Prefix: every return list and every return. */
  allReturns: () => ['returns'] as const,
  returns: (query: ReturnsQuery) => ['returns', 'list', query] as const,
  returnDetail: (returnId: string) => ['returns', 'detail', returnId] as const,
  /** `GET /api/orders/{id}`: the order a return is about (its lines, its customer). */
  orderById: (orderId: string) => ['orders', 'by-id', orderId] as const,

  customers: (query: CustomersQuery) => ['customers', 'list', query] as const,
  /** Prefix: every page of the users list. */
  allUsers: () => ['session', 'users'] as const,
  users: (page: number) => ['session', 'users', page] as const,
  suppliers: () => ['session', 'suppliers'] as const,

  /** Prefix: every settings section. */
  allSettings: () => ['settings'] as const,
  /** `/api/admin/settings/{section}`: shop, payments, shipping, vat… */
  settings: (section: string) => ['settings', section] as const,
  team: () => ['team'] as const,
  /** Prefix: the activity log, whatever its length. */
  allActivity: () => ['activity'] as const,
  activity: (limit: number) => ['activity', limit] as const,
};
