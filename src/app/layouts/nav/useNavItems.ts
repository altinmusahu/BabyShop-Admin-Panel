import { useQuery } from '@tanstack/react-query';
import { useSession } from '@/features/auth';
import { dashboardQueries } from '@/features/dashboard';
import { useOrdersToPrepare } from '@/features/orders';

export type NavKey =
  | 'dashboard'
  | 'orders'
  | 'products'
  | 'categories'
  | 'brands'
  | 'ages'
  | 'stock'
  | 'supplier'
  | 'users'
  | 'customers'
  | 'birthLists'
  | 'promoCodes'
  | 'returns'
  | 'journal'
  | 'settings';

/** `children`: sub-pages listed under their section ("Produits › Catégories"). */
export type NavItem = {
  key: NavKey;
  to: string;
  badge: number;
  end?: boolean;
  children?: NavItem[];
};

/** The sidebar, in the design's order, with live badges. Admin-only entries are left out for staff. */
export function useNavItems(): NavItem[] {
  const session = useSession();
  const toPrepare = useOrdersToPrepare();
  const counts = useQuery(dashboardQueries.counts());
  const isAdmin = session?.role === 'Admin';

  const items: (NavItem & { adminOnly?: boolean })[] = [
    { key: 'dashboard', to: '/', badge: 0, end: true },
    { key: 'orders', to: '/commandes', badge: toPrepare },
    {
      key: 'products',
      to: '/produits',
      badge: 0,
      children: [
        { key: 'categories', to: '/produits/categories', badge: 0 },
        { key: 'brands', to: '/produits/marques', badge: 0 },
        { key: 'ages', to: '/produits/ages', badge: 0 },
      ],
    },
    { key: 'stock', to: '/stock', badge: counts.data?.stockAlerts ?? 0 },
    { key: 'supplier', to: '/fournisseurs', badge: 0 },
    { key: 'customers', to: '/clients', badge: 0 },
    { key: 'users', to: '/utilisateurs', badge: 0, adminOnly: true },
    { key: 'birthLists', to: '/listes-de-naissance', badge: 0 },
    { key: 'promoCodes', to: '/codes-promo', badge: 0 },
    { key: 'returns', to: '/retours', badge: counts.data?.returnsToHandle ?? 0 },
    { key: 'journal', to: '/journal', badge: 0 },
    { key: 'settings', to: '/parametres', badge: 0, adminOnly: true },
  ];

  return items.filter((item) => !item.adminOnly || isAdmin);
}
