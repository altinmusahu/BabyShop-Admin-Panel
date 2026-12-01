/**
 * The back office's API contract: routes the screens call that the .NET API does not offer yet,
 * in the shape `openapi-typescript` generates. Response shapes are the Zod schemas in each
 * feature's `api/schemas.ts`.
 * Each route is listed in docs/api-needs.md; delete it here once `pnpm api:gen` picks it up.
 */
type Json<T> = { content: { 'application/json': T } };
type Ok = { 200: { headers: Record<string, unknown>; content: { 'application/json': unknown } } };
type NoContent = { 204: { headers: Record<string, unknown>; content?: never } };
type Created = { 201: { headers: Record<string, unknown>; content: { 'application/json': unknown } } };
type Params<Q, P> = [P] extends [undefined] ? { query?: Q } : { query?: Q; path: P };

/** A GET with query `Q` and path parameters `P` (`undefined` when there are none). */
type Get<Q = undefined, P = undefined> = {
  get: { parameters: Params<Q, P>; requestBody?: never; responses: Ok };
};

/** A POST, PUT or DELETE with body `B` (`undefined` when there is none), answered with `R`. */
type Send<Method extends 'post' | 'put' | 'delete', B, P = undefined, R = NoContent> = Record<
  Method,
  [B] extends [undefined]
    ? { parameters: Params<undefined, P>; requestBody?: never; responses: R }
    : { parameters: Params<undefined, P>; requestBody: Json<B>; responses: R }
>;

type Language = { language: string };
type Paging = { page?: number | undefined; pageSize?: number | undefined };
type Id = { id: string };
type Section = { section: string };
/** One settings section's values: the shapes are in `features/settings/api/schemas.ts`. */
type SettingsBody = Record<string, unknown>;

export type PendingPaths = {
  /**
   * Shipped in the backend (`AuthController`), not yet in `schema.d.ts`: clears the
   * `access_token` cookie. Move to `api` after the next `pnpm api:gen`.
   */
  '/api/auth/logout': Send<'post', undefined>;
  /**
   * Shipped in the backend (`AuthController`), not yet in `schema.d.ts`: the first sign-in of an
   * account created without a password. Sets the password, then the `access_token` cookie.
   * Move to `api` after the next `pnpm api:gen`.
   */
  '/api/auth/signup_and_login': Send<'post', { userId: string; password: string }, undefined, Ok>;

  /** Badges of the navigation: orders to prepare, stock alerts, returns to handle. */
  '/api/admin/counts': Get;
  /** Today's sales, orders, average basket, active birth lists, the last 7 days. */
  '/api/admin/dashboard': Get<Language>;
  /** Variants at or under their reorder level, with the customers waiting for them. */
  '/api/admin/stock/low': Get<Language>;

  /**
   * Shipped in the backend (`OrdersController`), not yet in `schema.d.ts`: how many orders are
   * `Placed` (waiting to be prepared), as a bare number. Move to `api` after the next `pnpm api:gen`.
   */
  '/api/orders/get-number-order': Get;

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
   * One settings section (shop, payments, shipping, vat, birth-lists, emails, security,
   * integrations). PUT sends the editable fields only; read-only ones (Stripe account, SSL…) stay.
   */
  '/api/admin/settings/{section}': Get<undefined, Section> & Send<'put', SettingsBody, Section>;
  /** Multipart `file`: the logo (SVG or PNG) or the site icon. */
  '/api/admin/settings/shop/{asset}': Send<'post', { file: Blob }, { asset: 'logo' | 'icon' }>;
  '/api/admin/settings/payments/stripe/disconnect': Send<'post', undefined>;
  '/api/admin/settings/shipping/la-poste/connect': Send<'post', undefined>;
  /** Turns on an app of "Applications connectées" (newsletter, Google Shopping…). */
  '/api/admin/integrations/{key}/connect': Send<'post', undefined, { key: string }>;

  /**
   * Shipped in the backend (`UsersController`), not yet in `schema.d.ts`: creates a Staff account,
   * tied to a supplier when `supplierId` is set. Move to `api` after the next `pnpm api:gen`.
   */
  '/api/users/create-user': Send<
    'post',
    {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      phoneNumber: string | null;
      preferredLanguage: string;
      marketingConsent: boolean;
      supplierId: string | null;
    },
    undefined,
    Created
  >;

  /** Members of the back office with their role, 2FA and last sign-in. */
  '/api/admin/team': Get;
  '/api/admin/team/invitations': Send<'post', { email: string; role: string }>;
  '/api/admin/team/{id}': Send<'put', { role: string }, Id> & Send<'delete', undefined, Id>;
  /** Sends the invitation e-mail again. */
  '/api/admin/team/{id}/invitation': Send<'post', undefined, Id>;
  /** The latest entries of the activity log, newest first, sentences in the request's language. */
  '/api/admin/activity': Get<{ limit?: number | undefined }>;
};
