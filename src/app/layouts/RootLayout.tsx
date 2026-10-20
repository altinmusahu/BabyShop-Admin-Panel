import { Outlet, useLoaderData } from 'react-router';
import { IntlProvider } from 'use-intl';
import { timeZone } from '@/shared/i18n/config';
import { ToastProvider } from '@/shared/ui';
import type { rootLoader } from './rootLoader';

/** Translations and toasts around every page, signed in or not. */
export function RootLayout() {
  const { locale, messages } = useLoaderData<typeof rootLoader>();

  return (
    <IntlProvider locale={locale} messages={messages} timeZone={timeZone}>
      <ToastProvider>
        <Outlet />
      </ToastProvider>
    </IntlProvider>
  );
}
