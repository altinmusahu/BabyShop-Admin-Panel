import { NavLink } from 'react-router';
import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { settingsPages } from '@/features/settings/lib/sections';

/**
 * The sections of "Paramètres": a card with a line under each title on desktops, a row of pills
 * that scrolls sideways on phones and tablets.
 */
export function SettingsNav() {
  const t = useTranslations('settings');

  return (
    <nav
      aria-label={t('navLabel')}
      className="min-w-0 rounded-card bg-white ring-2 ring-line ring-inset lg:sticky lg:top-6 lg:p-4"
    >
      <p className="hidden px-4 pt-2 pb-3 eyebrow text-encre/65 lg:block">{t('title')}</p>
      <ul className="flex gap-1.5 overflow-x-auto p-2 lg:flex-col lg:overflow-visible lg:p-0">
        {settingsPages.map((page) => (
          <li key={page.key} className="shrink-0">
            <NavLink
              to={`/parametres/${page.path}`}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 flex-col justify-center rounded-nav px-4 py-2 transition-colors',
                  isActive ? 'bg-encre text-white' : 'hover:bg-lilas',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="font-display font-semibold whitespace-nowrap">
                    {t(`nav.${page.key}.label`)}
                  </span>
                  <span
                    className={cn(
                      'hidden text-small lg:block',
                      isActive ? 'text-white/85' : 'text-encre/75',
                    )}
                  >
                    {t(`nav.${page.key}.description`)}
                  </span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
