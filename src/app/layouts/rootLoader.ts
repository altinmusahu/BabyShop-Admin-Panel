import type { ShouldRevalidateFunctionArgs } from 'react-router';
import { localeStore } from '@/shared/i18n/locale';
import { loadMessages } from '@/shared/i18n/messages';

/** The interface language and its messages, before anything renders. */
export async function rootLoader() {
  const locale = localeStore.get();
  document.documentElement.lang = locale;
  return { locale, messages: await loadMessages(locale) };
}

/** Only when the language changes (`revalidate()` on the same URL), not on every navigation. */
export function rootShouldRevalidate({ currentUrl, nextUrl }: ShouldRevalidateFunctionArgs) {
  return currentUrl.href === nextUrl.href;
}
