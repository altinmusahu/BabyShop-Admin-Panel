import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Card, ErrorNotice, Pagination, Skeleton } from '@/shared/ui';
import { ordersQueries } from '@/features/orders/api/queries';
import { statusFilters, useAllOrdersParams } from '@/features/orders/hooks/useAllOrdersParams';
import { AllOrdersFilters } from './AllOrdersFilters';
import { AllOrdersTable } from './AllOrdersTable';

/** Every order of the shop (`/api/orders/all_orders`), by status and period; this month first. */
export function AllOrders() {
  const [params, update, hrefFor] = useAllOrdersParams();
  const orders = useQuery({
    ...ordersQueries.all({
      status: statusFilters[params.statut] ?? '',
      start: params.du,
      end: params.au,
      page: params.page,
    }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-6">
      <AllOrdersFilters
        status={params.statut}
        start={params.du}
        end={params.au}
        statusHref={(statut) => hrefFor({ statut })}
        onPeriodChange={(period) => {
          update(period, { replace: true });
        }}
      />
      <Card padding="none" className="p-3 sm:px-4 sm:py-5">
        {orders.isPending ? (
          <Skeleton className="h-80" />
        ) : orders.isError ? (
          <ErrorNotice error={orders.error} onRetry={() => void orders.refetch()} />
        ) : (
          <AllOrdersTable orders={orders.data.items} start={params.du} end={params.au} />
        )}
      </Card>
      {orders.data && (
        <Pagination
          page={params.page}
          totalPages={Math.ceil(orders.data.totalCount / orders.data.pageSize)}
          hrefFor={(page) => hrefFor({ page })}
        />
      )}
    </div>
  );
}
