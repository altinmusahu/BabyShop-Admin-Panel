import type { z } from 'zod';
import { unwrap, unwrapAs } from './client';

type FetchResult = { data?: unknown; error?: unknown; response: Response };

/** Reads a resource from the API, checked against `schema`. */
export function read<T extends z.ZodType>(
  schema: T,
  request: () => Promise<FetchResult>,
): Promise<z.output<T>> {
  return unwrapAs(schema, request());
}

/** Writes to the API; throws an `ApiError` when the call fails. */
export async function write(request: () => Promise<FetchResult>): Promise<void> {
  await unwrap(request());
}
