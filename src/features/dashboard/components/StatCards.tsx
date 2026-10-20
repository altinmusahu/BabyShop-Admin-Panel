import { useFormatter, useLocale, useTranslations } from 'use-intl';
import { formatWeekday } from '@/shared/lib/dates';
import { formatChf } from '@/shared/lib/money';
import type { Dashboard } from '../api/schemas';
import { StatCard } from './StatCard';

/** Sales today, orders, average basket, active birth lists. */
export function StatCards({ figures }: { figures: Dashboard }) {
  const t = useTranslations('dashboard.stats');
  const format = useFormatter();
  const locale = useLocale();
  const today = figures.lastSevenDays.at(-1)?.date ?? new Date().toISOString();

  return (
    <dl className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        tone="soleil"
        label={t('salesToday')}
        value={formatChf(figures.salesToday)}
        noteTone={figures.salesTrend >= 0 ? 'good' : 'neutral'}
        note={t('trend', {
          trend: format.number(figures.salesTrend, { style: 'percent', signDisplay: 'exceptZero' }),
          weekday: formatWeekday(today, locale),
        })}
      />
      <StatCard
        tone="menthe"
        label={t('orders')}
        value={format.number(figures.ordersToday)}
        note={t('toPrepare', { count: figures.ordersToPrepare })}
      />
      <StatCard
        tone="ciel"
        label={t('averageBasket')}
        value={formatChf(figures.averageBasket)}
        note={t('overDays', { days: figures.averageBasketDays })}
      />
      <StatCard
        tone="coeur"
        label={t('activeLists')}
        value={format.number(figures.activeBirthLists)}
        note={t('newLists', { count: figures.newBirthListsThisWeek })}
      />
    </dl>
  );
}
