import { useCallback, useState } from 'react';

const STORAGE_KEY = 'babyin.admin.sidebar-collapsed';

function readCollapsed(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Whether the desktop sidebar is folded away, to give wide tables the room. A per-person
 * convenience: kept in localStorage, and open when storage is unavailable.
 */
export function useSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState(readCollapsed);

  const toggle = useCallback(() => {
    setCollapsed((current) => {
      const next = !current;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Storage blocked (private mode): the choice lasts until the page reloads.
      }
      return next;
    });
  }, []);

  return [collapsed, toggle] as const;
}
