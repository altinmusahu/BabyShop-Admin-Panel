import type { Header, RowData } from '@tanstack/react-table';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import type { DataTableFeatures } from './features';

type SortableHeaderProps<TData extends RowData> = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- any column value type
  header: Header<DataTableFeatures, TData, any>;
  className?: string;
  children: ReactNode;
};

const ariaSort = { asc: 'ascending', desc: 'descending' } as const;

/** A column header; when the column sorts, a button that toggles the order, with `aria-sort`. */
export function SortableHeader<TData extends RowData>({
  header,
  className,
  children,
}: SortableHeaderProps<TData>) {
  const column = header.column;
  const headerClass = cn('eyebrow tracking-[0.08em] whitespace-nowrap text-encre/70', className);

  if (!column.getCanSort()) {
    return (
      <th scope="col" className={headerClass}>
        {children}
      </th>
    );
  }

  const sorted = column.getIsSorted();
  return (
    <th scope="col" aria-sort={sorted ? ariaSort[sorted] : 'none'} className={headerClass}>
      <button
        type="button"
        onClick={column.getToggleSortingHandler()}
        className="-mx-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 uppercase hover:bg-lilas hover:text-encre"
      >
        {children}
        <SortArrow direction={sorted} />
      </button>
    </th>
  );
}

function SortArrow({ direction }: { direction: false | 'asc' | 'desc' }) {
  return (
    <svg
      viewBox="0 0 12 16"
      className={cn('h-3.5 w-2.5', !direction && 'opacity-40')}
      fill="currentColor"
      aria-hidden="true"
    >
      {direction !== 'desc' && <path d="M6 1l4.5 5h-9z" />}
      {direction !== 'asc' && <path d="M6 15l4.5-5h-9z" />}
    </svg>
  );
}
