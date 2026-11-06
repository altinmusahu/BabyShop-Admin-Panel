import type { SettingsSection } from '../api/schemas';

export const settingsPages = [
  { key: 'payments', path: 'paiements' },
  { key: 'shipping', path: 'livraison' },
  { key: 'vat', path: 'tva' },
  { key: 'birthLists', path: 'liste-promotions' },
  { key: 'emails', path: 'emails' },
  { key: 'team', path: 'equipe' },
  { key: 'integrations', path: 'integrations' },
] as const;

export type SettingsPageKey = (typeof settingsPages)[number]['key'];

export const settingsPath = (key: SettingsPageKey) =>
  `/parametres/${settingsPages.find((page) => page.key === key)?.path ?? ''}`;

/** The page that shows each API section. */
export const pageOfSection: Record<SettingsSection, SettingsPageKey> = {
  payments: 'payments',
  shipping: 'shipping',
  vat: 'vat',
  'birth-lists': 'birthLists',
  emails: 'emails',
  security: 'team',
  integrations: 'integrations',
};
