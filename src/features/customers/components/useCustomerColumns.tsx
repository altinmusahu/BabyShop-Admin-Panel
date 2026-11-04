import { useMemo } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { formatDate } from '@/shared/lib/dates';
import { columnHelper, StatusPill } from '@/shared/ui';
import type { Customer } from '../api/schemas';
import { NotGiven } from './NotGiven';

const column = columnHelper<Customer>();

/** Columns of the customers list; name, e-mail, sign-up and last sign-in sort on the server. */
export function useCustomerColumns() {
  const t = useTranslations('customers.columns');
  const tCustomers = useTranslations('customers');
  const locale = useLocale();

  return useMemo(
    () =>
      column.columns([
        column.accessor('lastName', {
          id: 'name',
          header: t('customer'),
          meta: { rowHeader: true },
          cell: ({ row }) => (
            <span className="text-body font-bold">
              {row.original.firstName} {row.original.lastName}
            </span>
          ),
        }),
        column.accessor('email', {
          header: t('email'),
          cell: ({ row }) => (
            <span className="flex flex-col items-start gap-1">
              <span className="text-small font-semibold break-all">{row.original.email}</span>
              {!row.original.emailConfirmed && (
                <StatusPill tone="soleil">{tCustomers('unconfirmed')}</StatusPill>
              )}
            </span>
          ),
        }),
        column.accessor('phoneNumber', {
          header: t('phone'),
          enableSorting: false,
          cell: (info) => info.getValue() ?? <NotGiven label={tCustomers('noPhone')} />,
          meta: { className: 'whitespace-nowrap' },
        }),
        column.accessor('orderCount', {
          header: t('orders'),
          enableSorting: false,
          meta: { className: 'tabular-nums' },
        }),
        column.accessor('marketingConsent', {
          header: t('newsletter'),
          enableSorting: false,
          cell: (info) =>
            info.getValue() ? (
              <StatusPill tone="menthe">{tCustomers('subscribed')}</StatusPill>
            ) : (
              <NotGiven label={tCustomers('notSubscribed')} />
            ),
        }),
        column.accessor('preferredLanguage', {
          header: t('language'),
          enableSorting: false,
          cell: (info) => info.getValue().toUpperCase(),
        }),
        column.accessor('status', {
          header: t('status'),
          enableSorting: false,
          cell: (info) =>
            info.getValue() === 'Active' ? (
              <StatusPill tone="menthe">{tCustomers('status.Active')}</StatusPill>
            ) : (
              <StatusPill tone="rouge">{tCustomers('status.Suspended')}</StatusPill>
            ),
        }),
        column.accessor('createdAt', {
          id: 'created',
          header: t('created'),
          sortDescFirst: true,
          cell: (info) => formatDate(info.getValue(), locale),
          meta: { className: 'whitespace-nowrap tabular-nums' },
        }),
        column.accessor('lastLoginAt', {
          id: 'lastlogin',
          header: t('lastLogin'),
          sortDescFirst: true,
          cell: (info) => {
            const value = info.getValue();
            return value ? formatDate(value, locale) : tCustomers('never');
          },
          meta: { className: 'whitespace-nowrap tabular-nums' },
        }),
      ]),
    [t, tCustomers, locale],
  );
}
