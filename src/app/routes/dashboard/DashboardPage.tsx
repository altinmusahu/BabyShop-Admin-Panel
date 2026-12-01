import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'use-intl';
import { authQueries, useSession } from '@/features/auth';
import { DashboardFigures } from '@/features/dashboard';
import { ToPrepareCard } from '@/features/orders';
import { env } from '@/shared/config/env';
import { capitalize, formatWeekdayDate } from '@/shared/lib/dates';
import { buttonVariants, PageHeader } from '@/shared/ui';
import { GlobalSearch } from './GlobalSearch';

/** "Bonjour Altin": today's figures, the week, low stock and what to prepare. */
export function DashboardPage() {
  const t = useTranslations('dashboard');
  const locale = useLocale();
  const me = useQuery(authQueries.me());
  // The search falls back to the customers list, which a supplier's account does not have.
  const canSearch = useSession()?.audience !== 'supplier';

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={me.data ? t('greeting', { name: me.data.firstName }) : t('title')}
        meta={
          <>
            <span className="text-encre/80">
              {capitalize(formatWeekdayDate(new Date().toISOString(), locale))}
            </span>
          </>
        }
        actions={
          <>
            {canSearch && <GlobalSearch />}
            <a
              href={env.VITE_SHOP_URL}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: 'ghost', className: 'ring-line' })}
            >
              {t('viewShop')}
              <span className="sr-only">{t('opensInNewTab')}</span>
            </a>
          </>
        }
      />
      <DashboardFigures />
      <ToPrepareCard />
    </div>
  );
}
