import { NavLink } from 'react-router';
import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { CountBadge } from '@/shared/ui';
import { useNavItems } from './useNavItems';

/** The main navigation; the current section in Encre, badges for what waits. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations('nav');
  const items = useNavItems();

  return (
    <nav aria-label={t('label')}>
      <ul className="flex flex-col gap-1.5">
        {items.map((item) => (
          <li key={item.key}>
            <NavLink
              to={item.to}
              end={item.end ?? false}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex min-h-12 items-center justify-between gap-3 rounded-nav px-5 font-display text-body font-semibold transition-colors',
                  isActive ? 'bg-encre text-white' : 'hover:bg-lilas',
                )
              }
            >
              {t(item.key)}
              <CountBadge
                count={item.badge}
                label={t(`badge.${item.key}`, { count: item.badge })}
              />
            </NavLink>
            {item.children && (
              <ul className="mt-1.5 ml-5 flex flex-col gap-1 border-l-2 border-line pl-2">
                {item.children.map((child) => (
                  <li key={child.key}>
                    <NavLink
                      to={child.to}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cn(
                          'flex min-h-11 items-center rounded-nav px-4 text-ui font-bold transition-colors',
                          isActive ? 'bg-lilas text-encre' : 'text-encre/80 hover:bg-lilas',
                        )
                      }
                    >
                      {t(child.key)}
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
