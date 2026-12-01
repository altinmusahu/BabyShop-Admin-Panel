import { redirect, type LoaderFunctionArgs } from 'react-router';
import { queryClient } from '@/app/queryClient';
import { authQueries, toSession, type Audience, type Session } from '@/features/auth';
import { queryKeys } from '@/shared/api/keys';
import { signedOutStore, supplierScopeStore } from '@/shared/api/session';

/** `/connexion?retour=/commandes?vue=expediees`: back to the same list after signing in. */
export function loginPath(returnTo: string): string {
  return returnTo === '/' ? '/connexion' : `/connexion?retour=${encodeURIComponent(returnTo)}`;
}

/** Only internal paths: `?retour=https://…` or `//evil.example` must not send anyone away. */
export function safeReturnPath(value: string | null): string {
  return value?.startsWith('/') && !value.startsWith('//') ? value : '/';
}

/**
 * Who the cookie belongs to, asked to the API (`/api/users/me`, cached; asked again after a
 * 401). `null` without a valid cookie, or for a customer's. Nothing is kept in the browser.
 */
async function loadSession(): Promise<Session | null> {
  if (signedOutStore.get()) queryClient.removeQueries({ queryKey: queryKeys.me() });
  const me = await queryClient.query(authQueries.me()).catch(() => null);
  const session = me ? toSession(me) : null;
  if (session) {
    signedOutStore.set(false);
    supplierScopeStore.set(session.supplierId);
  }
  return session;
}

/** The back office: Staff and Admin only. Anyone else goes to the sign-in page and comes back. */
export async function requireStaff({ request }: LoaderFunctionArgs) {
  const { pathname, search } = new URL(request.url);
  if (!(await loadSession())) throw redirect(loginPath(`${pathname}${search}`));
  return null;
}

/**
 * Screens for some audiences only (see `Audience`): anyone else gets the polite "no access" page.
 * Signed-out people are already sent to sign-in by `requireStaff` on the layout.
 */
export function requireAudience(...audiences: Audience[]) {
  return async () => {
    const session = await loadSession();
    if (session && !audiences.includes(session.audience)) {
      throw new Response(null, { status: 403 });
    }
    return null;
  };
}

/** The sign-in page: someone whose cookie is still valid goes straight back in. */
export async function guestsOnly({ request }: LoaderFunctionArgs) {
  if (await loadSession()) {
    throw redirect(safeReturnPath(new URL(request.url).searchParams.get('retour')));
  }
  return null;
}
