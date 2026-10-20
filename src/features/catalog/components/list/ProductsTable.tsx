import { useMemo } from 'react';
import { Link } from 'react-router';
import { useTranslations } from 'use-intl';
import { formatChf } from '@/shared/lib/money';
import { columnHelper, DataTable, EmptyState, useDataTable } from '@/shared/ui';
import type { ProductListItem } from '@/features/catalog/api/schemas';
import { ProductStatusPill } from '../ProductStatusPill';
import { StockPill } from '../StockPill';

const column = columnHelper<ProductListItem>();

type ProductsTableProps = { products: ProductListItem[]; searched: boolean };

/** One row per product; the name opens the editor. */
export function ProductsTable({ products, searched }: ProductsTableProps) {
  const t = useTranslations('products.list');
  const tProducts = useTranslations('products');

  const columns = useMemo(
    () =>
      column.columns([
        column.accessor('name', {
          header: t('product'),
          meta: { rowHeader: true },
          cell: (info) => (
            <Link
              to={`/produits/${info.row.original.id}`}
              className="font-bold hover:text-deep hover:underline"
            >
              {info.getValue() ?? tProducts('untitled')}
            </Link>
          ),
        }),
        column.accessor('categoryLabel', { header: t('category') }),
        column.accessor('status', {
          header: t('status'),
          cell: (info) => <ProductStatusPill status={info.getValue()} />,
        }),
        column.accessor('fromPrice', {
          header: t('fromPrice'),
          cell: (info) => {
            const price = info.getValue();
            return price === null ? '—' : formatChf(price);
          },
          meta: { className: 'tabular-nums' },
        }),
        column.accessor('variantCount', {
          header: t('variants'),
          meta: { className: 'tabular-nums' },
        }),
        column.accessor('available', {
          header: t('stock'),
          cell: (info) => <StockPill available={info.getValue()} />,
        }),
      ]),
    [t, tProducts],
  );

  const table = useDataTable({ data: products, columns, getRowId: (product) => product.id });

  return (
    <DataTable
      table={table}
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
