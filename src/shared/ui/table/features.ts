import {
  createColumnHelper,
  metaHelper,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  type RowData,
} from '@tanstack/react-table';

type ColumnMeta = {
  /** Classes for the header and body cells of the column (width, alignment). */
  className?: string;
  /** The first column names the row: rendered as `<th scope="row">`. */
  rowHeader?: boolean;
};

/**
 * One feature registry for every list in the back office: sorting (manual — the data source
 * sorts, the URL holds the sort) and row selection for bulk actions.
 */
export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  rowSelectionFeature,
  columnMeta: metaHelper<ColumnMeta>(),
});

export type DataTableFeatures = typeof dataTableFeatures;

/** `const column = columnHelper<Order>(); column.columns([column.accessor('total', {…})])` */
export function columnHelper<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>();
}
