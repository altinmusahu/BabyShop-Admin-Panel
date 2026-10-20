import { useMemo } from 'react';
import { useTranslations } from 'use-intl';
import { formatChfAmount } from '@/shared/lib/money';
import { columnHelper, DataTable, useDataTable, CardTitle, Card } from '@/shared/ui';
import type { Variant } from '@/features/catalog/api/schemas';
import { StockPill } from '../StockPill';
import { AddVariantDialog } from './AddVariantDialog';

const column = columnHelper<Variant>();

type VariantsCardProps = { productId: string; variants: Variant[] };

/** Sizes and colours with their SKU, price and stock. */
export function VariantsCard({ productId, variants }: VariantsCardProps) {
  const t = useTranslations('products.variants');

  const columns = useMemo(
    () =>
      column.columns([
        column.accessor('size', { header: t('size'), meta: { rowHeader: true } }),
        column.accessor('color', { header: t('color') }),
        column.accessor('sku', { header: t('sku'), meta: { className: 'tabular-nums' } }),
        column.accessor('price', {
          header: t('price'),
          cell: (info) => formatChfAmount(info.getValue()),
          meta: { className: 'tabular-nums' },
        }),
        column.accessor('available', {
          header: t('stock'),
          cell: (info) => (
            <StockPill available={info.getValue()} stockAlerts={info.row.original.stockAlerts} />
          ),
        }),
      ]),
    [t],
  );

  const table = useDataTable({ data: variants, columns, getRowId: (variant) => variant.id });

  return (
    <Card className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle id="variants-title">{t('title')}</CardTitle>
        <AddVariantDialog productId={productId} />
      </div>
      <DataTable
        table={table}
        minWidthClass="min-w-[34rem]"
        caption={t('title')}
        empty={<p className="px-4 py-6 text-body">{t('empty')}</p>}
      />
    </Card>
  );
}
