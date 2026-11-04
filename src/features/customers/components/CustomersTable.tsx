import { functionalUpdate, type SortingState } from '@tanstack/react-table';
import { useTranslations } from 'use-intl';
import { DataTable, EmptyState, useDataTable } from '@/shared/ui';
import type { Customer } from '../api/schemas';
import { useCustomerColumns } from './useCustomerColumns';

type CustomersTableProps = {
  customers: Customer[];
  sorting: SortingState;
  onSort: (sorting: SortingState) => void;
  searched: boolean;
};

/** One row per customer; sorting a column asks the API for that order. */
export function CustomersTable({ customers, sorting, onSort, searched }: CustomersTableProps) {
  const t = useTranslations('customers');
  const columns = useCustomerColumns();
  const table = useDataTable({
    data: customers,
    columns,
    getRowId: (customer) => customer.id,
    sorting,
    onSortingChange: (updater) => {
      onSort(functionalUpdate(updater, sorting));
    },
  });

  return (
    <DataTable
      table={table}
      minWidthClass="min-w-[64rem]"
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
