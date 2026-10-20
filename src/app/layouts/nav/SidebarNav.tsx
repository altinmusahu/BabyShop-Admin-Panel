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
          </li>
        ))}
      </ul>
    </nav>
  );
}
