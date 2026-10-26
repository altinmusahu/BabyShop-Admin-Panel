import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useTranslations } from 'use-intl';
import { formatChf } from '@/shared/lib/money';
import {
  Button,
  Card,
  CardTitle,
  columnHelper,
  DataTable,
  EmptyState,
  StatusPill,
  useDataTable,
} from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import type { Variant } from '@/features/catalog/api/schemas';
import { AddVariantDialog } from './AddVariantDialog';
import { StockStepper } from './stock/StockStepper';

const column = columnHelper<Variant>();
const orDash = (value: string | null) => value ?? '—';

/** The sizes/colours sold, with price, age and units available; "+ Ajouter une variante". */
export function VariantsCard({ productId, variants }: { productId: string; variants: Variant[] }) {
  const t = useTranslations('products.variants');
  const ageRanges = useQuery(catalogQueries.ageRanges());
  const [adding, setAdding] = useState(false);

  const columns = useMemo(
    () =>
      column.columns([
        column.accessor('barcode', {
          header: t('barcode'),
          meta: { rowHeader: true, className: 'font-bold whitespace-nowrap' },
        }),
        column.accessor('size', { header: t('size'), cell: (info) => orDash(info.getValue()) }),
        column.accessor('color', { header: t('color'), cell: (info) => orDash(info.getValue()) }),
        column.accessor('ageRangeId', {
          header: t('ageRange'),
          cell: (info) => {
            const range = ageRanges.data?.find((item) => item.id === info.getValue());
            return range ? (range.label ?? range.code) : '—';
          },
        }),
        column.accessor('price', {
          header: t('price'),
          cell: (info) => formatChf(info.getValue()),
          meta: { className: 'whitespace-nowrap tabular-nums' },
        }),
        column.accessor('weightGrams', {
          header: t('weight'),
          cell: (info) => {
            const grams = info.getValue();
            return grams === null ? '—' : t('grams', { grams });
          },
          meta: { className: 'whitespace-nowrap tabular-nums' },
        }),
        column.accessor('available', {
          header: t('available'),
          cell: ({ row }) => <StockStepper productId={productId} variant={row.original} />,
        }),
        column.accessor('isActive', {
          header: t('state'),
          cell: (info) =>
            info.getValue() ? (
              <StatusPill tone="menthe">{t('active')}</StatusPill>
            ) : (
              <StatusPill tone="neutral">{t('inactive')}</StatusPill>
            ),
        }),
      ]),
    [t, ageRanges.data, productId],
  );

  const table = useDataTable({ data: variants, columns, getRowId: (variant) => variant.id });

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle>{t('title')}</CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setAdding(true);
          }}
        >
          {t('add')}
        </Button>
      </div>
      <DataTable
        table={table}
        minWidthClass="min-w-[56rem]"
        caption={t('caption')}
        empty={<EmptyState className="mt-2" title={t('empty.title')} body={t('empty.body')} />}
      />
      {adding && (
        <AddVariantDialog
          productId={productId}
          sortOrder={variants.length}
          open={adding}
          onOpenChange={setAdding}
        />
      )}
    </Card>
  );
}
