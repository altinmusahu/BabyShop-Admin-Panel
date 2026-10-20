import { useCallback, useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import type { z } from 'zod';

type Flat = Record<string, string | number>;

/** The URL params after a change: defaults are left out; changing a filter goes back to page 1. */
function nextParams(
  current: URLSearchParams,
  patch: Partial<Record<string, string | number>>,
  defaults: Flat,
) {
  const next = new URLSearchParams(current);
  if (!('page' in patch)) next.delete('page');
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined || value === '' || value === defaults[key]) next.delete(key);
    else next.set(key, String(value));
  }
  return next;
}

/**
 * List state (tab, search, sort, page…) kept in the URL, so a filtered list can be bookmarked,
 * shared and restored with Back. `schema` turns the raw params into typed values with defaults
 * (`z.coerce` for numbers, `.catch()` for garbage).
 *
 * Returns the state, `update(patch)` to change it, and `hrefFor(patch)` for links (tabs, pages).
 */
export function useSearchState<S extends z.ZodType<Flat>>(schema: S) {
  const [params, setParams] = useSearchParams();
  const { pathname } = useLocation();

  const defaults = useMemo(() => schema.parse({}), [schema]);
  const state = useMemo(() => schema.parse(Object.fromEntries(params)), [schema, params]);

  const update = useCallback(
    (patch: Partial<z.output<S>>, { replace = false }: { replace?: boolean } = {}) => {
      setParams((current) => nextParams(current, patch, defaults), { replace });
    },
    [setParams, defaults],
  );

  const hrefFor = useCallback(
    (patch: Partial<z.output<S>>) => {
      const query = nextParams(params, patch, defaults).toString();
      return query ? `${pathname}?${query}` : pathname;
    },
    [params, defaults, pathname],
  );

  return [state, update, hrefFor] as const;
}
