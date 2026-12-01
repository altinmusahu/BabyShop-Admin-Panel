export type StaffRole = 'Staff' | 'Admin';

export function isStaffRole(value: unknown): value is StaffRole {
  return value === 'Staff' || value === 'Admin';
}

/**
 * Nothing about the session is stored in the browser: the API's HttpOnly `access_token` cookie
 * is the only truth, and `GET /api/users/me` says who it belongs to. This flag only remembers
 * that the API answered 401 (cookie missing or expired), so open pages go back to sign-in; it
 * clears as soon as `/api/users/me` answers again.
 */
let signedOut = false;
const listeners = new Set<() => void>();

export const signedOutStore = {
  get: (): boolean => signedOut,

  set: (value: boolean) => {
    if (value === signedOut) return;
    signedOut = value;
    for (const listener of listeners) listener();
  },

  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

/**
 * The supplier a signed-in supplier account works for (`null` for the shop team). Set by the
 * session check before any page renders; the API client adds it to the lists it scopes.
 */
let supplierScope: string | null = null;

export const supplierScopeStore = {
  get: (): string | null => supplierScope,
  set: (supplierId: string | null) => {
    supplierScope = supplierId;
  },
};
