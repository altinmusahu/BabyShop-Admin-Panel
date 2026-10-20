import type { Locale } from './config';
import type fr from './messages/fr.json';

export type Messages = typeof fr;

const loaders: Record<Locale, () => Promise<{ default: Messages }>> = {
  fr: () => import('./messages/fr.json'),
  de: () => import('./messages/de.json'),
  en: () => import('./messages/en.json'),
  it: () => import('./messages/it.json'),
};

/** Each locale is its own chunk, so a member of staff only downloads the language they read. */
export async function loadMessages(locale: Locale): Promise<Messages> {
  return (await loaders[locale]()).default;
}
