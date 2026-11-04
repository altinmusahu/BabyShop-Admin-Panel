import { functionalUpdate, type SortingState } from '@tanstack/react-table';
import { useTranslations } from 'use-intl';
import { DataTable, EmptyState, useDataTable } from '@/shared/ui';
import type { StockRow } from '../api/schemas';
import { useStockColumns } from './useStockColumns';

type StockTableProps = {
  rows: StockRow[];
  sorting: SortingState;
  onSort: (sorting: SortingState) => void;
  searched: boolean;
};

/** One row per variant; sorting a column asks the API for that order. */
export function StockTable({ rows, sorting, onSort, searched }: StockTableProps) {
  const t = useTranslations('stock.list');
  const columns = useStockColumns();
  const table = useDataTable({
    data: rows,
    columns,
    getRowId: (row) => row.variantId,
    sorting,
    onSortingChange: (updater) => {
      onSort(functionalUpdate(updater, sorting));
    },
  });

  return (
    <DataTable
      table={table}
      minWidthClass="min-w-[48rem]"
      caption={t('caption')}
      empty={
        <EmptyState
          className="mt-4"
          title={searched ? t('noResults') : t('empty')}
          body={searched ? t('noResultsBody') : undefined}
        />
      }
    />
  );
}
