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

export type PendingPaths = {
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

  /**
   * A product image as multipart/form-data: ProductVariantId, IsPrimary and the Image file. The API
   * uploads it (ProductImages folder) and answers the image. Today the route takes a FileUrl (JSON).
   */
  '/api/products/{id}/images': Send<
    'post',
    { productVariantId: string; isPrimary: boolean },
    Id,
    Ok
  >;

  /** Customers with their stage, orders, total spent, birth list progress and language. */
  '/api/admin/customers': Get<Paging>;
};
