import createClient, { type ClientOptions, type Middleware } from 'openapi-fetch';
import type { z } from 'zod';
import { env } from '@/shared/config/env';
import { toApiError } from './errors';
import type { PendingPaths } from './pending';
import type { paths } from './schema';
import { sessionStore } from './session';

const options: ClientOptions = {
  baseUrl: env.VITE_API_BASE_URL || window.location.origin,
};

/**
 * Sends the staff member's token and interface language with every call, so ProblemDetails come
 * back in their language. A 401 means the token is no longer valid: forget it, the guard redirects.
 */
const session: Middleware = {
  onRequest({ request }) {
    const current = sessionStore.get();
    if (current) request.headers.set('Authorization', `Bearer ${current.accessToken}`);
    if (document.documentElement.lang) {
      request.headers.set('Accept-Language', document.documentElement.lang);
    }
    return request;
  },
  onResponse({ request, response }) {
    if (response.status === 401 && request.headers.has('Authorization')) sessionStore.set(null);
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
