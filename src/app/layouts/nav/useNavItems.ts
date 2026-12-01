import { useQuery } from '@tanstack/react-query';
import { useSession, type Audience } from '@/features/auth';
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

type NavEntry = Omit<NavItem, 'children'> & {
  /** Who sees it; the routes refuse the same audiences (see router.tsx). */
  for: readonly Audience[];
  children?: NavEntry[];
};

const EVERYONE = ['admin', 'staff', 'supplier'] as const;
const SHOP_TEAM = ['admin', 'staff'] as const;

/** Only the entries the session's audience may open; a section without children loses its list. */
function visibleTo(audience: Audience, entries: NavEntry[]): NavItem[] {
  return entries
    .filter((entry) => entry.for.includes(audience))
    .map((entry) => {
      const item: NavItem = { key: entry.key, to: entry.to, badge: entry.badge };
      if (entry.end) item.end = true;
      const visible = entry.children ? visibleTo(audience, entry.children) : [];
      if (visible.length > 0) item.children = visible;
      return item;
    });
}

/**
 * The sidebar, in the design's order, with live badges. A supplier's account sees its own
 * dashboard, orders, products, stock, returns and users; staff see everything but users and
 * settings.
 */
export function useNavItems(): NavItem[] {
  const session = useSession();
  const toPrepare = useOrdersToPrepare();
  const counts = useQuery(dashboardQueries.counts());
  if (!session) return [];

  return visibleTo(session.audience, [
    { key: 'dashboard', to: '/', badge: 0, end: true, for: EVERYONE },
    { key: 'orders', to: '/commandes', badge: toPrepare, for: EVERYONE },
    {
      key: 'products',
      to: '/produits',
      badge: 0,
      for: EVERYONE,
      children: [
        { key: 'categories', to: '/produits/categories', badge: 0, for: SHOP_TEAM },
        { key: 'brands', to: '/produits/marques', badge: 0, for: SHOP_TEAM },
        { key: 'ages', to: '/produits/ages', badge: 0, for: SHOP_TEAM },
      ],
    },
    { key: 'stock', to: '/stock', badge: counts.data?.stockAlerts ?? 0, for: EVERYONE },
    { key: 'supplier', to: '/fournisseurs', badge: 0, for: SHOP_TEAM },
    { key: 'customers', to: '/clients', badge: 0, for: SHOP_TEAM },
    { key: 'users', to: '/utilisateurs', badge: 0, for: ['admin', 'supplier'] },
    { key: 'birthLists', to: '/listes-de-naissance', badge: 0, for: SHOP_TEAM },
    { key: 'promoCodes', to: '/codes-promo', badge: 0, for: SHOP_TEAM },
    {
      key: 'returns',
      to: '/retours',
      badge: counts.data?.returnsToHandle ?? 0,
      for: EVERYONE,
    },
    { key: 'journal', to: '/journal', badge: 0, for: SHOP_TEAM },
    { key: 'settings', to: '/parametres', badge: 0, for: ['admin'] },
  ]);
}
