import { useMemo } from 'react';
import { Link } from 'react-router';
import { useTranslations } from 'use-intl';
import { formatChf } from '@/shared/lib/money';
import { columnHelper, DataTable, EmptyState, StatusPill, useDataTable } from '@/shared/ui';
import type { ProductListItem } from '@/features/catalog/api/schemas';
import { ProductStatusPill } from '../ProductStatusPill';

const column = columnHelper<ProductListItem>();

type ProductsTableProps = { products: ProductListItem[]; filtered: boolean };

/** One row per product, featured first (the API's order); the name opens the product. */
export function ProductsTable({ products, filtered }: ProductsTableProps) {
  const t = useTranslations('products.list');
  const tProducts = useTranslations('products');

  const columns = useMemo(
    () =>
      column.columns([
        column.accessor('primaryImageUrl', {
          header: () => <span className="sr-only">{t('photo')}</span>,
          cell: (info) => {
            const url = info.getValue();
            return url ? (
              <img
                src={url}
                alt=""
                loading="lazy"
                className="size-12 rounded-field bg-white object-cover ring-2 ring-line"
              />
            ) : (
              <span aria-hidden="true" className="block size-12 rounded-field bg-tint-peche" />
            );
          },
          meta: { className: 'w-16' },
        }),
        column.accessor('name', {
          header: t('product'),
          meta: { rowHeader: true },
          cell: (info) => (
            <Link
              to={`/produits/${info.row.original.productId}`}
              className="font-bold hover:text-deep hover:underline"
            >
              {info.getValue() ?? tProducts('untitled')}
            </Link>
          ),
        }),
        column.accessor('brandName', { header: t('brand') }),
        column.accessor('status', {
          header: t('status'),
          cell: (info) => <ProductStatusPill status={info.getValue()} />,
        }),
        column.display({
          id: 'labels',
          header: t('labels'),
          cell: ({ row }) => (
            <span className="flex flex-wrap gap-1.5">
              {row.original.isFeatured && <StatusPill tone="coeur">{t('featured')}</StatusPill>}
              {row.original.isOrganic && <StatusPill tone="menthe">{t('organic')}</StatusPill>}
            </span>
          ),
        }),
        column.accessor('fromPrice', {
          header: t('fromPrice'),
          cell: (info) => {
            const price = info.getValue();
            return price === null ? '—' : formatChf(price);
          },
          meta: { className: 'whitespace-nowrap tabular-nums' },
        }),
      ]),
    [t, tProducts],
  );

  const table = useDataTable({
    data: products,
    columns,
    getRowId: (product) => product.productId,
  });

  return (
    <DataTable
      table={table}
      minWidthClass="min-w-[44rem]"
      caption={t('caption')}
      empty={
        <EmptyState
          className="mt-4"
          title={filtered ? t('noResults') : t('empty')}
          body={filtered ? t('noResultsBody') : t('emptyBody')}
        />
      }
    />
  );
}
