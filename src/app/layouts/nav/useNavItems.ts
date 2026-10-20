import { useQuery } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import { dashboardQueries } from '@/features/dashboard';
import { useOrdersToPrepare } from '@/features/orders';

export type NavKey =
  | 'dashboard'
  | 'orders'
  | 'products'
  | 'stock'
  | 'customers'
  | 'birthLists'
  | 'promoCodes'
  | 'returns'
  | 'journal'
  | 'settings';

export type NavItem = { key: NavKey; to: string; badge: number; end?: boolean };

/** The sidebar, in the design's order, with live badges. Admin-only entries are left out for staff. */
export function useNavItems(): NavItem[] {
  const session = useSession();
  const toPrepare = useOrdersToPrepare();
  const counts = useQuery(dashboardQueries.counts());
  const isAdmin = session?.role === 'Admin';

  const items: (NavItem & { adminOnly?: boolean })[] = [
    { key: 'dashboard', to: '/', badge: 0, end: true },
    { key: 'orders', to: '/commandes', badge: toPrepare },
    { key: 'products', to: '/produits', badge: 0 },
    { key: 'stock', to: '/stock', badge: counts.data?.stockAlerts ?? 0 },
    { key: 'customers', to: '/clients', badge: 0 },
    { key: 'birthLists', to: '/listes-de-naissance', badge: 0 },
    { key: 'promoCodes', to: '/codes-promo', badge: 0 },
    { key: 'returns', to: '/retours', badge: counts.data?.returnsToHandle ?? 0 },
    { key: 'journal', to: '/journal', badge: 0 },
    { key: 'settings', to: '/parametres', badge: 0, adminOnly: true },
  ];

  return items.filter((item) => !item.adminOnly || isAdmin);
}
