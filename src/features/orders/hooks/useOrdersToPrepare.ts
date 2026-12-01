import { useQuery } from '@tanstack/react-query';
import { ordersQueries } from '../api/queries';

/** How many orders wait to be prepared, for the navigation badge (0 while loading). */
export function useOrdersToPrepare(): number {
  return useQuery(ordersQueries.toPrepare()).data ?? 0;
}
