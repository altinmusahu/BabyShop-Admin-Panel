import type { SortingState } from '@tanstack/react-table';

/** `total-desc` in the URL ↔ `[{ id: 'total', desc: true }]` for the table. */
export function toSorting(param: string): SortingState {
  const match = /^([a-zA-Z]+)-(asc|desc)$/.exec(param);
  if (!match) return [];
  const [, id = '', direction] = match;
  return [{ id, desc: direction === 'desc' }];
}

export function toSortParam(sorting: SortingState): string {
  const [first] = sorting;
  return first ? `${first.id}-${first.desc ? 'desc' : 'asc'}` : '';
}
