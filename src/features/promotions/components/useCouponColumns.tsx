import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useFormatter, useLocale, useTranslations } from 'use-intl';
import { formatDate } from '@/shared/lib/dates';
import { formatChf } from '@/shared/lib/money';
import { columnHelper, StatusPill } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog';
import type { Coupon } from '../api/schemas';
import { couponState, couponStateTone } from '../lib/couponState';
import { CouponRowActions } from './CouponRowActions';

const column = columnHelper<Coupon>();

/** Left out of the compact list (Paramètres › Liste & promotions). */
const COMPACT_HIDDEN = ['validity', 'actions'];

/** Columns of the promo code list, in the API's order. `compact`: no validity, no actions. */
export function useCouponColumns({ compact = false }: { compact?: boolean } = {}) {
  const t = useTranslations('promoCodes');
  const format = useFormatter();
  const locale = useLocale();
  const categories = useQuery(catalogQueries.categoryTranslations(locale));

  return useMemo(() => {
    const categoryName = (id: string) =>
      categories.data?.find((category) => category.categoryId === id)?.name ?? t('unknownCategory');

    const columns = column.columns([
      column.accessor('code', {
        header: t('list.code'),
        meta: { rowHeader: true },
        cell: ({ row }) => (
          <span className="flex flex-col">
            <code className="text-body font-bold">{row.original.code}</code>
            {row.original.description && (
              <span className="text-small font-semibold text-encre/75">
                {row.original.description}
              </span>
            )}
          </span>
        ),
      }),
      column.accessor('value', {
        header: t('list.discount'),
        cell: ({ row }) =>
          row.original.discountType === 'Percentage'
            ? `${format.number(row.original.value)} %`
            : formatChf(row.original.value),
        meta: { className: 'whitespace-nowrap font-bold tabular-nums' },
      }),
      column.display({
        id: 'conditions',
        header: t('list.conditions'),
        cell: ({ row }) => {
          const c = row.original;
          const lines = [
            c.minOrderAmount !== null &&
              t('rule.minOrder', { amount: formatChf(c.minOrderAmount) }),
            c.maxDiscountAmount !== null &&
              t('rule.maxDiscount', { amount: formatChf(c.maxDiscountAmount) }),
            c.categoryId !== null && t('rule.category', { name: categoryName(c.categoryId) }),
            c.maxRedemptionsPerCustomer !== null &&
              t('rule.perCustomer', { count: c.maxRedemptionsPerCustomer }),
            c.firstOrderOnly && t('rule.firstOrder'),
          ].filter((line): line is string => typeof line === 'string');
          return lines.length === 0 ? (
            t('rule.none')
          ) : (
            <ul className="flex flex-col gap-0.5 text-small font-semibold">
              {lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          );
        },
      }),
      column.accessor('redemptionCount', {
        header: t('list.uses'),
        cell: ({ row }) =>
          row.original.maxRedemptions === null
            ? row.original.redemptionCount
            : t('list.usesOf', {
                count: row.original.redemptionCount,
                max: row.original.maxRedemptions,
              }),
        meta: { className: 'whitespace-nowrap tabular-nums' },
      }),
      column.display({
        id: 'validity',
        header: t('list.validity'),
        cell: ({ row }) => {
          const { startsAt, endsAt } = row.original;
          if (!startsAt && !endsAt) return t('validity.always');
          if (!endsAt && startsAt)
            return t('validity.from', { date: formatDate(startsAt, locale) });
          if (!startsAt && endsAt) return t('validity.until', { date: formatDate(endsAt, locale) });
          return t('validity.between', {
            start: formatDate(startsAt ?? '', locale),
            end: formatDate(endsAt ?? '', locale),
          });
        },
        meta: { className: 'whitespace-nowrap' },
      }),
      column.display({
        id: 'status',
        header: t('list.status'),
        cell: ({ row }) => {
          const state = couponState(row.original);
          return <StatusPill tone={couponStateTone[state]}>{t(`state.${state}`)}</StatusPill>;
        },
      }),
      column.display({
        id: 'actions',
        header: () => <span className="sr-only">{t('list.actions')}</span>,
        cell: ({ row }) => <CouponRowActions coupon={row.original} />,
      }),
    ]);
    return compact
      ? columns.filter((definition) => !COMPACT_HIDDEN.includes(definition.id ?? ''))
      : columns;
  }, [t, format, locale, categories.data, compact]);
}
