import { useQuery } from '@tanstack/react-query';
import { useFormatter, useTranslations } from 'use-intl';
import { shopToday } from '@/shared/lib/dates';
import { formatChf } from '@/shared/lib/money';
import { dashboardQueries } from '../api/queries';
import type { Dashboard } from '../api/schemas';
import { StatCard } from './StatCard';

export function StatCards({ figures }: { figures: Dashboard }) {
  const t = useTranslations('dashboard.stats');
  const format = useFormatter();
  // Re-read on every render, so a dashboard left open past midnight moves to the new day.
  const salesToday = useQuery(dashboardQueries.salesByDay(shopToday()));

  return (
    <dl className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        tone="soleil"
        label={t('salesToday')}
        // The API answers null when nothing was paid today: that is CHF 0.00.
        value={salesToday.isSuccess ? formatChf(salesToday.data ?? 0) : '…'}
      />
      <StatCard tone="menthe" label={t('orders')} value={format.number(figures.ordersToday)} />
      <StatCard tone="ciel" label={t('averageBasket')} value={formatChf(figures.averageBasket)} />
      <StatCard
        tone="coeur"
        label={t('activeLists')}
        value={format.number(figures.activeBirthLists)}
      />
    </dl>
  );
}
