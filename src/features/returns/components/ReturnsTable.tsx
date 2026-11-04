import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { formatDate } from '@/shared/lib/dates';
import { formatChf } from '@/shared/lib/money';
import { Button, columnHelper, DataTable, EmptyState, useDataTable } from '@/shared/ui';
import type { ReturnListItem } from '../api/schemas';
import { ReturnDialog } from './ReturnDialog';
import { ReturnStatusPill } from './ReturnStatusPill';

const column = columnHelper<ReturnListItem>();

/** One row per return, newest first (the API's order); "Ouvrir" shows it and its next step. */
export function ReturnsTable({ rows, searched }: { rows: ReturnListItem[]; searched: boolean }) {
  const t = useTranslations('returns');
  const locale = useLocale();
  const [openId, setOpenId] = useState<string | null>(null);

  const columns = useMemo(
    () =>
      column.columns([
        column.accessor('number', {
          header: t('list.return'),
          meta: { rowHeader: true, className: 'font-bold tabular-nums' },
          cell: (info) => `#${String(info.getValue())}`,
        }),
        column.accessor('orderNumber', {
          header: t('list.order'),
          meta: { className: 'tabular-nums' },
          cell: (info) => `#${String(info.getValue())}`,
        }),
        column.accessor('email', {
          header: t('list.customer'),
          cell: ({ row }) => (
            <span className="flex flex-col">
              {row.original.customerName && (
                <span className="font-bold">{row.original.customerName}</span>
              )}
              <span className="text-small font-semibold break-all">{row.original.email}</span>
            </span>
          ),
        }),
        column.accessor('resolution', {
          header: t('list.resolution'),
          cell: (info) => t(`resolution.${info.getValue()}`),
        }),
        column.accessor('itemCount', {
          header: t('list.items'),
          meta: { className: 'tabular-nums' },
        }),
        column.accessor('approvedAmount', {
          header: t('list.approvedAmount'),
          meta: { className: 'whitespace-nowrap tabular-nums' },
          cell: (info) => {
            const amount = info.getValue();
            return amount === null ? '—' : formatChf(amount);
          },
        }),
        column.accessor('createdAt', {
          header: t('list.createdAt'),
          meta: { className: 'whitespace-nowrap tabular-nums' },
          cell: (info) => formatDate(info.getValue(), locale),
        }),
        column.accessor('status', {
          header: t('list.status'),
          cell: (info) => <ReturnStatusPill status={info.getValue()} />,
        }),
        column.display({
          id: 'actions',
          header: () => <span className="sr-only">{t('list.actions')}</span>,
          cell: ({ row }) => (
            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                aria-label={t('openLabel', { number: row.original.number })}
                onClick={() => {
                  setOpenId(row.original.id);
                }}
              >
                {t('open')}
              </Button>
            </div>
          ),
        }),
      ]),
    [t, locale],
  );

  const table = useDataTable({ data: rows, columns, getRowId: (row) => row.id });

  return (
    <>
      <DataTable
        table={table}
        minWidthClass="min-w-[60rem]"
        caption={t('list.caption')}
        empty={
          <EmptyState
            className="mt-4"
            title={searched ? t('noResults') : t('empty')}
            body={searched ? t('noResultsBody') : undefined}
          />
        }
      />
      {openId && (
        <ReturnDialog
          returnId={openId}
          open
          onOpenChange={(open) => {
            if (!open) setOpenId(null);
          }}
        />
      )}
    </>
  );
}
