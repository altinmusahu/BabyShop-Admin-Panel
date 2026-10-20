import { redirect, type LoaderFunctionArgs } from 'react-router';
import { queryClient } from '@/app/queryClient';
import { authQueries } from '@/features/auth';
import { sessionStore } from '@/shared/api/session';

/** `/connexion?retour=/commandes?vue=expediees`: back to the same list after signing in. */
export function loginPath(returnTo: string): string {
  return returnTo === '/' ? '/connexion' : `/connexion?retour=${encodeURIComponent(returnTo)}`;
}

/** Only internal paths: `?retour=https://…` or `//evil.example` must not send anyone away. */
export function safeReturnPath(value: string | null): string {
  return value?.startsWith('/') && !value.startsWith('//') ? value : '/';
}

/**
 * The back office: Staff and Admin only. Anyone else goes to the sign-in page and comes back.
 * The profile loads before the page, so a revoked token is caught here (401 → signed out).
 */
export async function requireStaff({ request }: LoaderFunctionArgs) {
  const { pathname, search } = new URL(request.url);
  const toLogin = () => redirect(loginPath(`${pathname}${search}`));
  if (!sessionStore.get()) throw toLogin();
  const me = await queryClient.query(authQueries.me()).catch(() => null);
  if (!me || !sessionStore.get()) throw toLogin();
  return null;
}

/** Users, roles and settings: admins only. Staff see a polite "réservé aux administrateurs". */
export function requireAdmin() {
  if (sessionStore.get()?.role !== 'Admin') throw new Response(null, { status: 403 });
  return null;
}

/** The sign-in page: someone already signed in goes straight to the dashboard. */
export function guestsOnly({ request }: LoaderFunctionArgs) {
  if (sessionStore.get()) {
    throw redirect(safeReturnPath(new URL(request.url).searchParams.get('retour')));
  }
  return null;
}
