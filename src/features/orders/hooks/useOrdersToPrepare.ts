import { useQuery } from '@tanstack/react-query';
import { ordersQueries } from '../api/queries';

/** How many orders wait to be prepared, for the navigation badge (0 while loading). */
export function useOrdersToPrepare(): number {
  const tabs = useQuery(ordersQueries.tabs());
  return tabs.data?.find((tab) => tab.view === 'a-preparer')?.count ?? 0;
}
