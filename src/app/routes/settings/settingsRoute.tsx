import { redirect, type RouteObject } from 'react-router';
import type * as Settings from '@/features/settings';

type PageComponent = keyof typeof Settings;

/** One page of "Paramètres"; the whole feature is one chunk, loaded with the first page. */
const page = (path: string, component: PageComponent): RouteObject => ({
  path,
  lazy: { Component: async () => (await import('@/features/settings'))[component] },
});

/** /parametres and its sections (admins only: the parent route checks it). */
export const settingsRoute: RouteObject = {
  path: 'parametres',
  children: [
    { index: true, loader: () => redirect('/parametres/boutique') },
    page('boutique', 'ShopSettings'),
    page('paiements', 'PaymentsSettings'),
    page('livraison', 'ShippingSettings'),
    page('tva', 'VatSettings'),
    page('liste-promotions', 'BirthListSettings'),
    page('emails', 'EmailSettings'),
    page('equipe', 'TeamSettings'),
    page('integrations', 'IntegrationsSettings'),
  ],
};
