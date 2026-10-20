import { isLocale, preferredLocale, type Locale } from './config';

const STORAGE_KEY = 'babyin.admin.locale';

function readStored(): Locale | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return isLocale(value) ? value : null;
  } catch {
    return null;
  }
}

/**
 * The interface language of this browser: chosen in the user menu, otherwise the browser's.
 * A per-person convenience, so it lives in localStorage and survives sign-out.
 */
export const localeStore = {
  get: (): Locale => readStored() ?? preferredLocale(navigator.languages),

  set: (locale: Locale) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Storage blocked: the choice lasts until the page reloads.
    }
    document.documentElement.lang = locale;
  },
};
