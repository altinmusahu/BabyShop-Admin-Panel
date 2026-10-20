const STORAGE_KEY = 'babyin.admin.session';

export type StaffRole = 'Staff' | 'Admin';

/** LoginResponseDto of a member of staff. Customers never get a session here. */
export type Session = { accessToken: string; expiresAt: string; userId: string; role: StaffRole };

export function isStaffRole(value: unknown): value is StaffRole {
  return value === 'Staff' || value === 'Admin';
}

function isSession(value: unknown): value is Session {
  return (
    typeof value === 'object' &&
    value !== null &&
    'accessToken' in value &&
    'expiresAt' in value &&
    'userId' in value &&
    'role' in value &&
    typeof value.accessToken === 'string' &&
    typeof value.expiresAt === 'string' &&
    typeof value.userId === 'string' &&
    isStaffRole(value.role)
  );
}

/** Storage can be unavailable (private mode, blocked site data): never let that throw. */
function safely<T>(run: () => T, fallback: T): T {
  try {
    return run();
  } catch {
    return fallback;
  }
}

function read(): Session | null {
  return safely(() => {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    return isSession(value) ? value : null;
  }, null);
}

const isExpired = (session: Session) => Date.parse(session.expiresAt) <= Date.now();

let current = read();
const listeners = new Set<() => void>();

/**
 * The signed-in staff member's access token (JWT). Kept in sessionStorage: it ends with the tab,
 * so a shared shop computer is not left signed in. The API client sends it as
 * `Authorization: Bearer …` and forgets it on a 401 or once it has expired.
 */
export const sessionStore = {
  get: (): Session | null => {
    if (current && isExpired(current)) sessionStore.set(null);
    return current;
  },

  set: (session: Session | null) => {
    if (session === current) return;
    current = session;
    safely(() => {
      if (session) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      else window.sessionStorage.removeItem(STORAGE_KEY);
    }, undefined);
    for (const listener of listeners) listener();
  },

  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
