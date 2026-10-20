import { hasLocale } from 'use-intl';

/** The back office speaks the shop's four languages; product content is translated into all of them. */
export const locales = ['fr', 'de', 'en', 'it'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'fr';
export const timeZone = 'Europe/Zurich';

export function isLocale(value: string | null | undefined): value is Locale {
  return hasLocale(locales, value ?? undefined);
}

/** First of the browser languages that the back office speaks, French otherwise. */
export function preferredLocale(languages: readonly string[]): Locale {
  for (const language of languages) {
    const base = language.slice(0, 2).toLowerCase();
    if (isLocale(base)) return base;
  }
  return defaultLocale;
}
