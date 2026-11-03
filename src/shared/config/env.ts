// zod/mini: env parsing runs at start-up, so it stays out of the way of the first bundle.
import { z } from 'zod/mini';

const schema = z.object({
  // No API_URL here: the browser always calls `/api` on its own origin, and the Vite proxy
  // (development) or `server.mjs` (production) forwards it. See `shared/api/client.ts`.
  /** The storefront, for "Voir la boutique" and product previews. */
  VITE_SHOP_URL: z._default(z.httpUrl(), 'https://shop.babyin.ch'),
});

export type Env = z.output<typeof schema>;

/** Throws at start-up, with every problem listed, when a variable is missing or malformed. */
export function parseEnv(source: Record<string, unknown>): Env {
  const result = schema.safeParse(source);
  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

export const env = parseEnv(import.meta.env);
