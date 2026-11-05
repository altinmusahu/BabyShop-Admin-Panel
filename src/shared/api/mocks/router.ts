import type { Middleware } from 'openapi-fetch';
import type { PendingPaths } from '../pending';

/**
 * TEMPORARY: answers the routes of `pending.ts` from memory until the backend ships them. Each
 * feature's mock file registers its routes with `mock()`; delete that file (and its line in
 * `mocks/index.ts`) to call the real API for that feature again.
 */

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';
type MockRequest = { path: Record<string, string>; query: URLSearchParams; body: unknown };
/** Returns the JSON body; `undefined` answers 204 No Content, a `Response` is sent as is. */
type MockHandler = (request: MockRequest) => unknown;

const handlers = new Map<string, MockHandler>();
const LATENCY_MS = 250;

export function mock(method: Method, path: keyof PendingPaths, handler: MockHandler): void {
  handlers.set(`${method} ${path}`, handler);
}

export const notFound = (): Response => new Response(null, { status: 404 });

/** Query numbers with a fallback: `?page=2` → 2. */
export function numberParam(query: URLSearchParams, name: string, fallback: number): number {
  const value = Number(query.get(name));
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export function paginate<T>(items: T[], query: URLSearchParams, defaultSize = 20) {
  const page = numberParam(query, 'page', 1);
  const pageSize = numberParam(query, 'pageSize', defaultSize);
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), page, pageSize, totalCount: items.length };
}

async function readBody(request: Request): Promise<unknown> {
  try {
    return (await request.clone().json()) as unknown;
  } catch {
    return undefined;
  }
}

export const mockMiddleware: Middleware = {
  async onRequest({ request, schemaPath, params }) {
    const handler = handlers.get(`${request.method} ${schemaPath}`);
    if (!handler) return undefined;

    const body = await readBody(request);
    const path = (params.path ?? {}) as Record<string, string>;
    const data = handler({ path, query: new URL(request.url).searchParams, body });
    await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));

    if (data instanceof Response) return data;
    if (data === undefined) return new Response(null, { status: 204 });
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  },
};
