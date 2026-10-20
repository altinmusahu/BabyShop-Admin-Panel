import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useLocale } from 'use-intl';
import { Card, ErrorNotice, Pagination, Skeleton } from '@/shared/ui';
import { ordersQueries } from '../api/queries';
import { useOrdersParams } from '../hooks/useOrdersParams';
import { OrderPreview } from './OrderPreview';
import { OrdersTable } from './OrdersTable';
import { OrdersTabs } from './OrdersTabs';

/** Tabs, the selectable list with its bulk actions, and the preview of one order. */
export function OrdersBoard() {
  const locale = useLocale();
  const [params, , hrefFor] = useOrdersParams();
  const orders = useQuery({
    ...ordersQueries.list({ view: params.vue, page: params.page, locale }),
    placeholderData: keepPreviousData,
  });

  const rows = orders.data?.items ?? [];
  // An order that left the tab (just shipped) hands the preview to the first one still in it.
  const previewId = rows.find((order) => order.id === params.commande)?.id ?? rows[0]?.id;

  return (
    <div className="flex flex-col gap-6">
      <OrdersTabs current={params.vue} hrefFor={(vue) => hrefFor({ vue, commande: '' })} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,21rem)]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card padding="none" className="p-3 sm:px-4 sm:py-5">
            {orders.isPending ? (
              <Skeleton className="h-80" />
            ) : orders.isError ? (
              <ErrorNotice error={orders.error} onRetry={() => void orders.refetch()} />
            ) : (
              // A new tab or page starts with nothing selected.
              <OrdersTable
                key={`${params.vue}-${String(params.page)}`}
                orders={rows}
                view={params.vue}
                previewHref={(commande) => hrefFor({ commande, page: params.page })}
              />
            )}
          </Card>
          {orders.data && (
            <Pagination
              page={params.page}
              totalPages={Math.ceil(orders.data.totalCount / orders.data.pageSize)}
              hrefFor={(page) => hrefFor({ page, commande: '' })}
            />
          )}
        </div>
        {previewId && <OrderPreview key={previewId} orderId={previewId} />}
      </div>
    </div>
  );
}
