import type { RowSelectionState } from '@tanstack/react-table';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { DataTable, EmptyState, useDataTable } from '@/shared/ui';
import type { OrderListItem, OrderView } from '../api/schemas';
import { BulkActions } from './BulkActions';
import { useOrderColumns } from './useOrderColumns';

type OrdersTableProps = {
  orders: OrderListItem[];
  view: OrderView;
  previewHref: (orderId: string) => string;
};

/** The orders of one tab; checked rows feed the bulk actions above them. */
export function OrdersTable({ orders, view, previewHref }: OrdersTableProps) {
  const t = useTranslations('orders');
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const columns = useOrderColumns(previewHref);
  const table = useDataTable({
    data: orders,
    columns,
    getRowId: (order) => order.id,
    rowSelection,
    onRowSelectionChange: setRowSelection,
  });

  const selectedIds = Object.keys(rowSelection).filter((id) => rowSelection[id]);

  return (
    <div className="flex flex-col gap-3">
      <BulkActions orderIds={selectedIds} />
      <DataTable
        table={table}
        minWidthClass="min-w-[36rem]"
        caption={t('list.caption', { tab: t(`tabs.${view}`) })}
        empty={
          <EmptyState
            className="mt-4"
            title={t(`empty.${view}.title`)}
            body={t(`empty.${view}.body`)}
          />
        }
      />
    </div>
  );
}
