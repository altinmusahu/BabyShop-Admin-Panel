import { useMemo } from 'react';
import { Link } from 'react-router';
import { useTranslations } from 'use-intl';
import { columnHelper } from '@/shared/ui';
import { StockPill } from '@/features/catalog';
import type { StockRow } from '../api/schemas';
import { variantPart } from '../lib/rowLabel';
import { StockRowActions } from './StockRowActions';

const column = columnHelper<StockRow>();

/** Columns of the Stock screen; `product`, `available` and `reorder` sort on the server. */
export function useStockColumns() {
  const t = useTranslations('stock.list');
  const tProducts = useTranslations('products');

  return useMemo(
    () =>
      column.columns([
        column.accessor('productName', {
          id: 'product',
          header: t('product'),
          meta: { rowHeader: true },
          cell: ({ row }) => (
            <span className="flex flex-col">
              <Link to={`/produits/${row.original.productId}`} className="link text-body font-bold">
                {row.original.productName ?? tProducts('untitled')}
              </Link>
              <span className="text-small font-semibold text-encre/75">
                {variantPart(row.original)}
              </span>
            </span>
          ),
        }),
        column.accessor('barcode', {
          header: t('barcode'),
          enableSorting: false,
          cell: (info) => <code className="text-small">{info.getValue()}</code>,
        }),
        column.accessor('quantityOnHand', {
          header: t('onHand'),
          enableSorting: false,
          meta: { className: 'tabular-nums' },
        }),
        column.accessor('quantityReserved', {
          header: t('reserved'),
          enableSorting: false,
          meta: { className: 'tabular-nums' },
        }),
        column.accessor('available', {
          header: t('available'),
          cell: (info) => <StockPill available={info.getValue()} />,
        }),
        column.accessor('reorderLevel', {
          id: 'reorder',
          header: t('reorderLevel'),
          meta: { className: 'tabular-nums' },
        }),
        column.display({
          id: 'actions',
          header: () => <span className="sr-only">{t('actions')}</span>,
          cell: ({ row }) => <StockRowActions row={row.original} />,
        }),
      ]),
    [t, tProducts],
  );
}
