import { useMemo } from 'react';
import { useFormatter, useTranslations } from 'use-intl';
import { formatChf } from '@/shared/lib/money';
import { columnHelper, StatusPill } from '@/shared/ui';
import type { Customer } from '../api/schemas';
import { StagePill } from './StagePill';

const column = columnHelper<Customer>();

/** Columns of the customers list; `name`, `orders` and `spent` sort on the server. */
export function useCustomerColumns() {
  const t = useTranslations('customers.columns');
  const tCustomers = useTranslations('customers');
  const format = useFormatter();

  return useMemo(
    () =>
      column.columns([
        column.accessor('lastName', {
          id: 'name',
          header: t('customer'),
          meta: { rowHeader: true },
          cell: ({ row }) => (
            <span className="flex flex-col">
              <span className="text-body font-bold">
                {row.original.firstName} {row.original.lastName}
              </span>
              <span className="text-small font-semibold text-encre/75">{row.original.email}</span>
            </span>
          ),
        }),
        column.accessor('city', {
          header: t('locality'),
          enableSorting: false,
          cell: ({ row }) => `${row.original.postalCode} ${row.original.city}`,
          meta: { className: 'whitespace-nowrap' },
        }),
        column.accessor('stage', {
          header: t('stage'),
          enableSorting: false,
          cell: (info) => <StagePill stage={info.getValue()} />,
        }),
        column.accessor('orderCount', {
          id: 'orders',
          header: t('orders'),
          sortDescFirst: true,
          meta: { className: 'tabular-nums' },
        }),
        column.accessor('totalSpent', {
          id: 'spent',
          header: t('spent'),
          sortDescFirst: true,
          cell: (info) => formatChf(info.getValue()),
          meta: { className: 'whitespace-nowrap tabular-nums' },
        }),
        column.accessor('birthListProgress', {
          header: t('list'),
          enableSorting: false,
          cell: (info) => {
            const progress = info.getValue();
            if (progress === null) {
              return (
                <>
                  <span aria-hidden="true">—</span>
                  <span className="sr-only">{tCustomers('noList')}</span>
                </>
              );
            }
            return (
              <StatusPill tone="menthe">{format.number(progress, { style: 'percent' })}</StatusPill>
            );
          },
        }),
        column.accessor('language', {
          header: t('language'),
          enableSorting: false,
          cell: (info) => info.getValue().toUpperCase(),
        }),
      ]),
    [t, tCustomers, format],
  );
}
