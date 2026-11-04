import { useMemo } from 'react';
import { useTranslations } from 'use-intl';
import { columnHelper, DataTable, EmptyState, useDataTable } from '@/shared/ui';
import type { AgeRange } from '@/features/catalog/api/schemas';
import { AgeRowActions } from './AgeRowActions';

const column = columnHelper<AgeRange>();

/** Every age range, in the API's order. */
export function AgesTable({ ages }: { ages: AgeRange[] }) {
  const t = useTranslations('products.ages');

  const columns = useMemo(
    () =>
      column.columns([
        column.accessor('code', {
          header: t('list.code'),
          cell: (info) => <code className="text-small">{info.getValue()}</code>,
          meta: { rowHeader: true },
        }),
        column.accessor('label', {
          header: t('list.label'),
          cell: (info) => info.getValue() ?? '—',
          meta: { className: 'font-bold' },
        }),
        column.display({
          id: 'months',
          header: t('list.months'),
          cell: ({ row }) =>
            t('list.monthsRange', { min: row.original.minMonths, max: row.original.maxMonths }),
        }),
        column.accessor('sizeLabel', {
          header: t('list.sizeLabel'),
          cell: (info) => info.getValue() ?? '—',
        }),
        column.accessor('sortOrder', { header: t('list.sortOrder') }),
        column.display({
          id: 'actions',
          header: () => <span className="sr-only">{t('list.actions')}</span>,
          cell: ({ row }) => <AgeRowActions age={row.original} />,
        }),
      ]),
    [t],
  );

  const table = useDataTable({ data: ages, columns, getRowId: (age) => age.id });

  return (
    <DataTable
      table={table}
      minWidthClass="min-w-[36rem]"
      caption={t('list.caption')}
      empty={<EmptyState className="mt-4" title={t('empty.title')} body={t('empty.body')} />}
    />
  );
}
