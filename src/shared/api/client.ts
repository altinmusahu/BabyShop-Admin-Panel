import createClient, { type ClientOptions, type Middleware } from 'openapi-fetch';
import type { z } from 'zod';
import { toApiError } from './errors';
import { mockMiddleware } from './mocks';
import type { PendingPaths } from './pending';
import type { paths } from './schema';
import { sessionStore } from './session';

const options: ClientOptions = {
  // Always same origin: `/api` goes through the Vite proxy in development and through `server.mjs`
  // in production, both forwarding to `API_URL`. A cross-site call (localhost:5174 → :7268, or one
  // `*.up.railway.app` host to another) would leave the SameSite=Lax cookie behind → 401.
  baseUrl: '',
  // The JWT travels as the API's HttpOnly `access_token` cookie.
  credentials: 'include',
};

/**
 * Sends the interface language with every call, so ProblemDetails come back in it. A 401 means the
 * cookie is missing or expired: end the session, the guard redirects.
 */
const session: Middleware = {
  onRequest({ request }) {
    if (document.documentElement.lang) {
      request.headers.set('Accept-Language', document.documentElement.lang);
    }
    return request;
  },
  onResponse({ response }) {
    if (response.status === 401) sessionStore.set(null);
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
