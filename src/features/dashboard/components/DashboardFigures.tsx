import { useQuery } from '@tanstack/react-query';
import { useLocale } from 'use-intl';
import { ErrorNotice, Skeleton } from '@/shared/ui';
import { dashboardQueries } from '../api/queries';
import { LowStockCard } from './LowStockCard';
import { SalesChart } from './SalesChart';
import { StatCards } from './StatCards';

/** The top of the dashboard: four figures, then the week's sales next to low stock. */
export function DashboardFigures() {
  const locale = useLocale();
  const figures = useQuery(dashboardQueries.figures(locale));

  return (
    <div className="flex flex-col gap-6">
      {figures.isPending ? (
        <Skeleton className="h-44" />
      ) : figures.isError ? (
        <ErrorNotice error={figures.error} onRetry={() => void figures.refetch()} />
      ) : (
        <StatCards figures={figures.data} />
      )}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        {figures.data ? (
          <SalesChart days={figures.data.lastSevenDays} />
        ) : (
          <Skeleton className="h-80" />
        )}
        <LowStockCard />
      </div>
    </div>
  );
}
