import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { formatChf } from '@/shared/lib/money';
import {
  Card,
  CardTitle,
  columnHelper,
  DataTable,
  EmptyState,
  ErrorNotice,
  Skeleton,
  StatusPill,
  useDataTable,
} from '@/shared/ui';
import { ordersQueries } from '../api/queries';
import type { OrderListItem } from '../api/schemas';
import { orderBadge, orderLabel, shortName } from '../lib/format';

const DASHBOARD_ROWS = 4;
const column = columnHelper<OrderListItem>();

/** Dashboard: the oldest orders still to prepare, with a way to all of them. */
export function ToPrepareCard() {
  const t = useTranslations('orders');
  const locale = useLocale();
  const orders = useQuery(
    ordersQueries.list({ view: 'a-preparer', page: 1, pageSize: DASHBOARD_ROWS, locale }),
  );

  const columns = useMemo(
    () =>
      column.columns([
        column.accessor('orderNumber', {
          header: t('list.order'),
          cell: (info) => (
            <Link
              to={`/commandes?commande=${info.row.original.id}`}
              className="hover:text-deep hover:underline"
            >
              {orderLabel(info.getValue())}
            </Link>
          ),
          meta: { rowHeader: true },
        }),
        column.accessor('city', {
          header: t('list.customer'),
          cell: ({ row }) =>
            `${shortName(row.original.firstName, row.original.lastName)}, ${row.original.city}`,
        }),
        column.accessor('itemCount', {
          header: t('list.items'),
          meta: { className: 'tabular-nums' },
        }),
        column.accessor('shippingMethod', {
          header: t('list.shipping'),
          cell: (info) => t(`shipping.${info.getValue()}`),
        }),
        column.accessor('grandTotal', {
          header: t('list.total'),
          cell: (info) => formatChf(info.getValue()),
          meta: { className: 'whitespace-nowrap tabular-nums' },
        }),
        column.display({
          id: 'status',
          header: t('list.status'),
          cell: ({ row }) => {
            const badge = orderBadge(row.original);
            return <StatusPill tone={badge.tone}>{t(`badge.${badge.key}`)}</StatusPill>;
          },
        }),
      ]),
    [t],
  );

  const table = useDataTable({
    data: orders.data?.items ?? NO_ORDERS,
    columns,
    getRowId: (order) => order.id,
  });

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <CardTitle>{t('toPrepare.title')}</CardTitle>
        <Link to="/commandes" className="link text-ui">
          {t('toPrepare.all')}
        </Link>
      </div>
      {orders.isPending ? (
        <Skeleton className="h-56" />
      ) : orders.isError ? (
        <ErrorNotice error={orders.error} onRetry={() => void orders.refetch()} />
      ) : (
        <DataTable
          table={table}
          caption={t('toPrepare.title')}
          empty={
            <EmptyState className="mt-4" headingLevel="h3" title={t('empty.a-preparer.title')} />
          }
        />
      )}
    </Card>
  );
}

const NO_ORDERS: OrderListItem[] = [];
