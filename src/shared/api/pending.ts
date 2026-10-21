/**
 * The back office's API contract: routes the screens call that the .NET API does not offer yet,
 * in the shape `openapi-typescript` generates. Response shapes are the Zod schemas in each
 * feature's `api/schemas.ts`.
 * Each route is listed in docs/api-needs.md; delete it here once `pnpm api:gen` picks it up.
 */
type Json<T> = { content: { 'application/json': T } };
type Ok = { 200: { headers: Record<string, unknown>; content: { 'application/json': unknown } } };
type NoContent = { 204: { headers: Record<string, unknown>; content?: never } };
type Params<Q, P> = [P] extends [undefined] ? { query?: Q } : { query?: Q; path: P };

/** A GET with query `Q` and path parameters `P` (`undefined` when there are none). */
type Get<Q = undefined, P = undefined> = {
  get: { parameters: Params<Q, P>; requestBody?: never; responses: Ok };
};

/** A POST or PUT with body `B` (`undefined` when there is none), answered with `R`. */
type Send<Method extends 'post' | 'put', B, P = undefined, R = NoContent> = Record<
  Method,
  [B] extends [undefined]
    ? { parameters: Params<undefined, P>; requestBody?: never; responses: R }
    : { parameters: Params<undefined, P>; requestBody: Json<B>; responses: R }
>;

type Language = { language: string };
type Paging = { page?: number | undefined; pageSize?: number | undefined };
type Id = { id: string };

export type ProductInput = {
  status: string;
  categoryId: string;
  translations: Record<
    string,
    { name: string; description: string | null; metaTitle: string | null } | null
  >;
  price: number;
  compareAtPrice: number | null;
  ageRangeIds: string[];
  tags: string[];
  slug: string;
  primaryImageId: string | null;
};

export type VariantInput = { size: string; color: string; sku: string; price: number };

export type PendingPaths = {
  /** Sign-in for the back office: sets the HttpOnly `access_token` cookie, answers `{ userId, role }`. */
  '/api/auth/login_admin': Send<'post', { email: string; password: string }, undefined, Ok>;
  /** Clears the `access_token` cookie. */
  '/api/auth/logout': Send<'post', undefined>;

  /** Badges of the navigation: orders to prepare, stock alerts, returns to handle. */
  '/api/admin/counts': Get;
  /** Today's sales, orders, average basket, active birth lists, the last 7 days. */
  '/api/admin/dashboard': Get<Language>;
  /** Variants at or under their reorder level, with the customers waiting for them. */
  '/api/admin/stock/low': Get<Language>;

  /** Orders of one tab (a-preparer, expediees, livrees, retours, toutes), with customer and delivery. */
  '/api/admin/orders': Get<Language & Paging & { view: string }>;
  /** How many orders each tab holds. */
  '/api/admin/orders/tabs': Get;
  '/api/admin/orders/{id}': Get<Language, Id>;
  '/api/admin/orders/{id}/shipped': Send<'post', undefined, Id>;
  '/api/admin/orders/{id}/notes': Send<'post', { text: string }, Id>;
  /** La Poste labels or delivery notes for several orders, as one PDF. */
  '/api/admin/orders/labels': Send<'post', { orderIds: string[] }, undefined, Ok>;
  '/api/admin/orders/delivery-notes': Send<'post', { orderIds: string[] }, undefined, Ok>;

  '/api/admin/products': Get<Language & Paging & { q?: string | undefined }>;
  '/api/admin/products/{id}': Get<undefined, Id> & Send<'put', ProductInput, Id>;
  '/api/admin/products/{id}/variants': Send<'post', VariantInput, Id, Ok>;
  /** A photo, sent as multipart/form-data. */
  '/api/admin/products/{id}/images': Send<'post', { file: string }, Id, Ok>;
  '/api/admin/categories': Get<Language>;
  '/api/admin/age-ranges': Get<Language>;

  /** Customers with their stage, orders, total spent, birth list progress and language. */
  '/api/admin/customers': Get<
    Paging & { segment?: string | undefined; q?: string | undefined; sort?: string | undefined }
  >;
};
