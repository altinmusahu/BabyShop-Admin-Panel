// zod/mini: env parsing runs at start-up, so it stays out of the way of the first bundle.
import { z } from 'zod/mini';

const schema = z.object({
  /** Origin of the .NET API. Empty means same origin (`/api`, proxied in development). */
  // Not z.httpUrl(): its hostname rule needs a dot, so it refuses `https://localhost:7268`.
  API_URL: z._default(z.union([z.literal(''), z.url({ protocol: /^https?$/ })]), ''),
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
