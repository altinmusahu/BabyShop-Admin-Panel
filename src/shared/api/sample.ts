import type { z } from 'zod';

const LATENCY_MS = 250;

/**
 * Answers a query with the built-in sample data (`VITE_SAMPLE_DATA=true`), through the same Zod
 * schema the API's response will go through, so swapping in `unwrapAs(schema, api.GET(…))` later
 * changes nothing for the screens. Feature `api/` folders are the only callers.
 */
export async function sampleResponse<T extends z.ZodType>(
  schema: T,
  data: z.input<T>,
): Promise<z.output<T>> {
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
  return schema.parse(structuredClone(data));
}

/** A sample write: waits like a request would, then resolves. */
export async function sampleWrite(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
}
