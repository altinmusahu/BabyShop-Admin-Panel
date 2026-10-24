import { useLocale, useTranslations } from 'use-intl';
import { formatDate } from '@/shared/lib/dates';
import { DataTable, EmptyState, useDataTable } from '@/shared/ui';
import type { AllOrder } from '@/features/orders/api/schemas';
import { useAllOrderColumns } from './useAllOrderColumns';

type AllOrdersTableProps = { orders: AllOrder[]; start: string; end: string };

/** One page of every order between two days; the API sorts, newest first. */
export function AllOrdersTable({ orders, start, end }: AllOrdersTableProps) {
  const t = useTranslations('orders.all');
  const locale = useLocale();
  const columns = useAllOrderColumns();
  const table = useDataTable({ data: orders, columns, getRowId: (order) => order.id });

  return (
    <DataTable
      table={table}
      minWidthClass="min-w-[44rem]"
      caption={t('caption', { start: formatDate(start, locale), end: formatDate(end, locale) })}
      empty={<EmptyState className="mt-4" title={t('empty.title')} body={t('empty.body')} />}
    />
  );
}
