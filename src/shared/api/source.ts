import type { z } from 'zod';
import { env } from '@/shared/config/env';
import { unwrap, unwrapAs } from './client';
import { sampleResponse, sampleWrite } from './sample';

type FetchResult = { data?: unknown; error?: unknown; response: Response };

/**
 * Reads a resource: the built-in sample while `VITE_SAMPLE_DATA=true`, the API otherwise. Both go
 * through `schema`, so the screens cannot tell them apart.
 */
export function read<T extends z.ZodType>(
  schema: T,
  sample: () => z.input<T>,
  request: () => Promise<FetchResult>,
): Promise<z.output<T>> {
  return env.VITE_SAMPLE_DATA ? sampleResponse(schema, sample()) : unwrapAs(schema, request());
}

/** Writes: applies the change to the in-memory sample, or sends the request. */
export async function write(
  sample: () => void,
  request: () => Promise<FetchResult>,
): Promise<void> {
  if (env.VITE_SAMPLE_DATA) {
    await sampleWrite();
    sample();
    return;
  }
  await unwrap(request());
}
