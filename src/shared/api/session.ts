const STORAGE_KEY = 'babyin.admin.session';

export type StaffRole = 'Staff' | 'Admin';

/**
 * Who is signed in, as `/api/auth/login_admin` answers it. Not a credential: the JWT is an
 * HttpOnly `access_token` cookie set by the API, which scripts cannot read. Customers never get a
 * session here.
 */
export type Session = { userId: string; role: StaffRole };

export function isStaffRole(value: unknown): value is StaffRole {
  return value === 'Staff' || value === 'Admin';
}

function isSession(value: unknown): value is Session {
  return (
    typeof value === 'object' &&
    value !== null &&
    'userId' in value &&
    'role' in value &&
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

let current = read();
const listeners = new Set<() => void>();

/**
 * The signed-in staff member, for the guards and the navigation. Kept in sessionStorage: it ends
 * with the tab, so a shared shop computer is not left signed in. The cookie decides what the API
 * accepts; a 401 from the API ends this session too.
 */
export const sessionStore = {
  get: (): Session | null => current,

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
