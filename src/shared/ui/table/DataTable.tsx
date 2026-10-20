import type { ReactTable } from '@tanstack/react-table';
import type { RowData } from '@tanstack/react-table';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import type { DataTableFeatures } from './features';
import { SortableHeader } from './SortableHeader';

type DataTableProps<TData extends RowData> = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- any selected state shape
  table: ReactTable<DataTableFeatures, TData, any>;
  /** Names the table for screen readers (it repeats the page or card heading). */
  caption: string;
  /** Shown instead of the body when there are no rows. */
  empty?: ReactNode;
  /** Below this width the table scrolls sideways instead of squeezing its columns. */
  minWidthClass?: string;
  className?: string;
};

const cellClass = 'px-3 py-4 text-left align-middle first:pl-3 last:pr-2';

/**
 * A list on a white card: eyebrow headers, hairline rows, a Lilas wash on selected rows. Headers of
 * sortable columns are buttons and carry `aria-sort`. Scrolls sideways on narrow screens.
 */
export function DataTable<TData extends RowData>({
  table,
  caption,
  empty,
  minWidthClass = 'min-w-[44rem]',
  className,
}: DataTableProps<TData>) {
  const rows = table.getRowModel().rows;

  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className={cn('w-full border-collapse', minWidthClass)}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id} className="border-b-2 border-line">
              {group.headers.map((header) => (
                <SortableHeader
                  key={header.id}
                  header={header}
                  className={cn(cellClass, header.column.columnDef.meta?.className)}
                >
                  {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                </SortableHeader>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              className={cn('border-b-2 border-line', row.getIsSelected() && 'bg-lilas')}
            >
              {row.getAllCells().map((cell) => {
                const meta = cell.column.columnDef.meta;
                const Cell = meta?.rowHeader ? 'th' : 'td';
                return (
                  <Cell
                    key={cell.id}
                    {...(meta?.rowHeader ? { scope: 'row' } : {})}
                    className={cn(cellClass, 'font-semibold', meta?.className)}
                  >
                    <table.FlexRender cell={cell} />
                  </Cell>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && empty}
    </div>
  );
}
