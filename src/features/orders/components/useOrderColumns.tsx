import { useMemo } from 'react';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { formatDayMonth, formatTime } from '@/shared/lib/dates';
import { formatChf } from '@/shared/lib/money';
import { columnHelper, SelectCheckbox } from '@/shared/ui';
import type { OrderListItem } from '../api/schemas';
import { orderLabel, shortName } from '../lib/format';
import { OrderTagPill } from './OrderTagPill';

const column = columnHelper<OrderListItem>();

/** Columns of the orders list. The order number opens the preview; `previewHref` builds its link. */
export function useOrderColumns(previewHref: (orderId: string) => string) {
  const t = useTranslations('orders');
  const locale = useLocale();

  return useMemo(
    () =>
      column.columns([
        column.display({
          id: 'select',
          header: ({ table }) => (
            <SelectCheckbox
              aria-label={t('list.selectAll')}
              checked={table.getIsAllRowsSelected()}
              indeterminate={table.getIsSomeRowsSelected()}
              onChange={table.getToggleAllRowsSelectedHandler()}
            />
          ),
          cell: ({ row }) => (
            <SelectCheckbox
              aria-label={t('list.selectRow', { order: orderLabel(row.original.orderNumber) })}
              checked={row.getIsSelected()}
              onChange={row.getToggleSelectedHandler()}
            />
          ),
          meta: { className: 'w-10' },
        }),
        column.accessor('orderNumber', {
          header: t('list.order'),
          meta: { rowHeader: true },
          cell: ({ row, getValue }) => (
            <span className="flex items-center gap-2 whitespace-nowrap">
              <Link
                to={previewHref(row.original.id)}
                replace
                className="font-display text-body font-semibold hover:text-deep hover:underline"
              >
                {orderLabel(getValue())}
              </Link>
              {row.original.tags.map((tag) => (
                <OrderTagPill key={tag} tag={tag} />
              ))}
            </span>
          ),
        }),
        column.accessor('placedAt', {
          header: t('list.date'),
          cell: (info) =>
            `${formatDayMonth(info.getValue(), locale)} ${formatTime(info.getValue(), locale)}`,
          meta: { className: 'whitespace-nowrap tabular-nums' },
        }),
        column.accessor('lastName', {
          header: t('list.customer'),
          cell: ({ row }) => shortName(row.original.firstName, row.original.lastName),
          meta: { className: 'whitespace-nowrap' },
        }),
        column.accessor('shippingMethod', {
          header: t('list.shipping'),
          cell: (info) => t(`shipping.${info.getValue()}`),
          meta: { className: 'whitespace-nowrap' },
        }),
        column.accessor('paymentMethod', {
          header: t('list.payment'),
          cell: (info) => t(`payment.${info.getValue()}`),
        }),
        column.accessor('grandTotal', {
          header: t('list.total'),
          cell: (info) => formatChf(info.getValue()),
          meta: { className: 'whitespace-nowrap tabular-nums' },
        }),
      ]),
    [t, locale, previewHref],
  );
}
