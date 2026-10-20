import {
  useTable,
  type ColumnDef,
  type OnChangeFn,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from '@tanstack/react-table';
import { dataTableFeatures, type DataTableFeatures } from './features';

const NO_SORTING: SortingState = [];
const NO_SELECTION: RowSelectionState = {};

type UseDataTableOptions<TData extends RowData> = {
  data: TData[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- accessor columns differ in value type
  columns: ColumnDef<DataTableFeatures, TData, any>[];
  getRowId: (row: TData) => string;
  /** Controlled by the URL (see useSearchState); leave out for an unsortable list. */
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  /** Controlled selection for bulk actions; leave out for a list without checkboxes. */
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;
};

/**
 * A TanStack table for `<DataTable>`. Rows come already sorted, filtered and paged by the data
 * source (`manualSorting`), so the browser never reorders a single page of a longer list.
 */
export function useDataTable<TData extends RowData>({
  data,
  columns,
  getRowId,
  sorting = NO_SORTING,
  onSortingChange,
  rowSelection = NO_SELECTION,
  onRowSelectionChange,
}: UseDataTableOptions<TData>) {
  return useTable({
    features: dataTableFeatures,
    columns,
    data,
    getRowId,
    manualSorting: true,
    enableSorting: onSortingChange !== undefined,
    enableSortingRemoval: false,
    enableRowSelection: onRowSelectionChange !== undefined,
    state: { sorting, rowSelection },
    ...(onSortingChange ? { onSortingChange } : {}),
    ...(onRowSelectionChange ? { onRowSelectionChange } : {}),
  });
}
