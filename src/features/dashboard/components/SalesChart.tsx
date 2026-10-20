import { useLocale, useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { formatShortWeekday, formatWeekday } from '@/shared/lib/dates';
import { formatChf } from '@/shared/lib/money';
import { Card, CardTitle } from '@/shared/ui';
import type { Dashboard } from '../api/schemas';

const MIN_BAR_PERCENT = 4;

/**
 * Sales of the last 7 days as bars, today in Coeur. A list underneath: screen readers hear
 * "mardi : CHF 612.00" for each day, the bars themselves are decorative.
 */
export function SalesChart({ days }: { days: Dashboard['lastSevenDays'] }) {
  const t = useTranslations('dashboard.chart');
  const locale = useLocale();
  const highest = Math.max(...days.map((day) => day.sales), 1);

  return (
    <Card className="flex flex-col gap-6">
      <CardTitle id="sales-chart">{t('title')}</CardTitle>
      <ol aria-labelledby="sales-chart" className="flex h-64 items-end gap-2 sm:gap-4">
        {days.map((day, index) => {
          const today = index === days.length - 1;
          return (
            <li key={day.date} className="flex h-full flex-1 flex-col justify-end gap-3">
              <span
                aria-hidden="true"
                className={cn(
                  'w-full rounded-t-[14px] rounded-b-[6px]',
                  today ? 'bg-coeur' : 'bg-pervenche',
                )}
                style={{
                  height: `${String(Math.max((day.sales / highest) * 100, MIN_BAR_PERCENT))}%`,
                }}
              />
              <span
                aria-hidden="true"
                className={cn(
                  'text-center text-small',
                  today ? 'font-extrabold' : 'font-bold text-encre/75',
                )}
              >
                {today ? t('today') : formatShortWeekday(day.date, locale)}
              </span>
              <span className="sr-only">
                {t('bar', {
                  day: today ? t('todayLong') : formatWeekday(day.date, locale),
                  amount: formatChf(day.sales),
                })}
              </span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
