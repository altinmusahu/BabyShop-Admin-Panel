import { Link } from 'react-router';
import { cn } from '@/shared/lib/cn';

type FilterTab = { value: string; label: string; href: string };

type FilterTabsProps = {
  /** Names the group for screen readers ("Filtrer les commandes"). */
  label: string;
  tabs: readonly FilterTab[];
  current: string;
  className?: string;
};

/**
 * Pill filters above a list ("À préparer (5)", "Expédiées (18)"…). Each is a link to the same
 * list with another URL filter, so filters can be opened in a new tab and survive a reload.
 */
export function FilterTabs({ label, tabs, current, className }: FilterTabsProps) {
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex flex-wrap gap-3">
        {tabs.map((tab) => {
          const active = tab.value === current;
          return (
            <li key={tab.value}>
              <Link
                to={tab.href}
                replace
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-12 items-center rounded-full px-5 font-display text-body font-semibold whitespace-nowrap transition-colors',
                  active
                    ? 'bg-encre text-white'
                    : 'bg-white ring-2 ring-line ring-inset hover:ring-pervenche',
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
