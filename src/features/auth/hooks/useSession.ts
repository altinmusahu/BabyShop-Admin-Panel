import { useQuery } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { signedOutStore } from '@/shared/api/session';
import { authQueries } from '../api/queries';
import { toSession, type Session } from '../lib/session';

/**
 * The current session, from `/api/users/me` (the route guards load it before any page renders).
 * `null` once the API answers 401, so the layout sends the person back to sign-in.
 */
export function useSession(): Session | null {
  const me = useQuery(authQueries.me());
  const signedOut = useSyncExternalStore(signedOutStore.subscribe, signedOutStore.get);
  return signedOut || !me.data ? null : toSession(me.data);
}
