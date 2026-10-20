import { useSyncExternalStore } from 'react';
import { sessionStore, type Session } from '@/shared/api/session';

/** The current session; re-renders when it changes (sign-in, sign-out, a 401). */
export function useSession(): Session | null {
  return useSyncExternalStore(sessionStore.subscribe, sessionStore.get);
}
