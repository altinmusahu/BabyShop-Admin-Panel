import { useMemo } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { formatDate, formatTime } from '@/shared/lib/dates';
import { formatChf } from '@/shared/lib/money';
import { columnHelper, StatusPill, type StatusTone } from '@/shared/ui';
import type { AllOrder } from '@/features/orders/api/schemas';
import { orderLabel } from '@/features/orders/lib/format';

const column = columnHelper<AllOrder>();

const statusTones: Record<AllOrder['status'], StatusTone> = {
  Pending: 'soleil',
  Placed: 'ciel',
  Processing: 'ciel',
  Completed: 'menthe',
  Cancelled: 'rouge',
};

const paymentTones: Record<AllOrder['paymentStatus'], StatusTone> = {
  Unpaid: 'soleil',
  Authorized: 'ciel',
  Paid: 'menthe',
  PartiallyRefunded: 'neutral',
  Refunded: 'neutral',
  Failed: 'rouge',
};

/** Columns of the list of every order: number, date, status, payment, delivery, total. */
export function useAllOrderColumns() {
  const t = useTranslations('orders');
  const locale = useLocale();

  return useMemo(
    () =>
      column.columns([
        column.accessor('orderNumber', {
          header: t('list.order'),
          meta: { rowHeader: true },
          cell: (info) => (
            <span className="font-display text-body font-semibold whitespace-nowrap">
              {orderLabel(info.getValue())}
            </span>
          ),
        }),
        column.accessor((order) => order.placedAt ?? order.createdAt, {
          id: 'date',
          header: t('list.date'),
          cell: (info) =>
            `${formatDate(info.getValue(), locale)} ${formatTime(info.getValue(), locale)}`,
          meta: { className: 'whitespace-nowrap tabular-nums' },
        }),
        column.accessor('status', {
          header: t('list.status'),
          cell: (info) => (
            <StatusPill tone={statusTones[info.getValue()]}>
              {t(`all.status.${info.getValue()}`)}
            </StatusPill>
          ),
        }),
        column.accessor('paymentStatus', {
          header: t('list.payment'),
          cell: (info) => (
            <StatusPill tone={paymentTones[info.getValue()]}>
              {t(`all.paymentStatus.${info.getValue()}`)}
            </StatusPill>
          ),
        }),
        column.accessor('fulfillmentStatus', {
          header: t('list.shipping'),
          cell: (info) => t(`all.fulfillment.${info.getValue()}`),
          meta: { className: 'whitespace-nowrap' },
        }),
        column.accessor('grandTotal', {
          header: t('list.total'),
          cell: (info) => formatChf(info.getValue()),
          meta: { className: 'whitespace-nowrap tabular-nums' },
        }),
      ]),
    [t, locale],
  );
}
