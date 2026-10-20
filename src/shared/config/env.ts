// zod/mini: env parsing runs at start-up, so it stays out of the way of the first bundle.
import { z } from 'zod/mini';

const flag = z.pipe(
  z._default(z.enum(['true', 'false']), 'true'),
  z.transform((value) => value === 'true'),
);

const schema = z.object({
  /** Origin of the .NET API. Empty means same origin (`/api`, proxied in development). */
  VITE_API_BASE_URL: z._default(z.union([z.literal(''), z.httpUrl()]), ''),
  /** Built-in sample data instead of the API, until the back office is connected. */
  VITE_SAMPLE_DATA: flag,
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
