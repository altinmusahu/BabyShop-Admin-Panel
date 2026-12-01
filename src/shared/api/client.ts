import createClient, { type ClientOptions, type Middleware } from 'openapi-fetch';
import type { z } from 'zod';
import { toApiError } from './errors';
import { mockMiddleware } from './mocks';
import type { PendingPaths } from './pending';
import type { paths } from './schema';
import { signedOutStore, supplierScopeStore } from './session';

const options: ClientOptions = {
  // Always same origin: `/api` goes through the Vite proxy in development and through `server.mjs`
  // in production, both forwarding to `API_URL`. A cross-site call (localhost:5174 → :7268, or one
  // `*.up.railway.app` host to another) would leave the SameSite=Lax cookie behind → 401.
  baseUrl: '',
  // The JWT travels as the API's HttpOnly `access_token` cookie.
  credentials: 'include',
};

/**
 * The lists, counts and figures a supplier account sees for its own supplier only: the panel adds
 * `?supplierId=` to them. The API must check it against the token (see docs/api-needs.md):
 * this parameter alone keeps nothing private.
 */
const SUPPLIER_SCOPED = new Set([
  '/api/admin/dashboard',
  '/api/admin/counts',
  '/api/admin/stock/low',
  '/api/orders/get-total-by-day',
  '/api/orders/get-number-order',
  '/api/admin/orders',
  '/api/admin/orders/tabs',
  '/api/orders/all_orders',
  '/api/products',
  '/api/stock',
  '/api/returns/all_returns',
  '/api/users',
]);

function withSupplierScope(request: Request): Request {
  const supplierId = supplierScopeStore.get();
  if (!supplierId || request.method !== 'GET') return request;
  const url = new URL(request.url);
  if (!SUPPLIER_SCOPED.has(url.pathname.replace(/\/$/, ''))) return request;
  url.searchParams.set('supplierId', supplierId);
  return new Request(url, request);
}

/**
 * Sends the interface language with every call, so ProblemDetails come back in it, and the
 * supplier on the lists it scopes. A 401 means the cookie is missing or expired: open pages go
 * back to sign-in.
 */
const session: Middleware = {
  onRequest({ request }) {
    if (document.documentElement.lang) {
      request.headers.set('Accept-Language', document.documentElement.lang);
    }
    return withSupplierScope(request);
  },
  onResponse({ response }) {
    if (response.status === 401) signedOutStore.set(true);
    return response;
  },
};

/** Typed client for the .NET API. Paths, parameters and bodies come from `schema.d.ts`. */
export const api = createClient<paths>(options);
api.use(session);

/**
 * Same API, for routes and parameters the backend does not have yet (see `pending.ts`).
 * Move each call to `api` when the backend ships it and `pnpm api:gen` picks it up.
 */
export const pendingApi = createClient<PendingPaths>(options);
pendingApi.use(session);
// TEMPORARY: in development, answer the pending routes with mock data (see `mocks/index.ts`).
if (import.meta.env.DEV) pendingApi.use(mockMiddleware);

type FetchResult = { data?: unknown; error?: unknown; response: Response };

/** Resolves when the call succeeded and throws an `ApiError` otherwise (for TanStack Query). */
export async function unwrap(request: Promise<FetchResult>): Promise<unknown> {
  const { data, error, response } = await request;
  if (!response.ok) throw toApiError(response.status, error);
  return data;
}

/**
 * Like `unwrap`, and checks the body against a Zod schema. The Swagger document has no response
 * schemas yet, so this is where response types come from — and a contract drift fails loudly here
 * instead of deep inside a component.
 */
export async function unwrapAs<T extends z.ZodType>(
  schema: T,
  request: Promise<FetchResult>,
): Promise<z.output<T>> {
  return schema.parse(await unwrap(request));
}
