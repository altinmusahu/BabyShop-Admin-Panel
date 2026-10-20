import type { RouteObject } from 'react-router';
import type { NavKey } from '@/app/layouts/nav/useNavItems';
import { ComingSoonPage } from './ComingSoonPage';

const page = (path: string, section: NavKey): RouteObject => ({
  path,
  element: <ComingSoonPage section={section} />,
});

/** Sections in the navigation whose screens come with the next designs. */
export const comingSoonRoutes = {
  staff: [
    page('stock', 'stock'),
    page('listes-de-naissance', 'birthLists'),
    page('codes-promo', 'promoCodes'),
    page('retours', 'returns'),
    page('journal', 'journal'),
  ],
  /** Behind `requireAdmin`. */
  admin: [page('parametres', 'settings')],
};
