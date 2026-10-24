import { useMemo } from 'react';
import { useTranslations } from 'use-intl';
import { columnHelper, DataTable, EmptyState, StatusPill, useDataTable } from '@/shared/ui';
import type { Brand } from '@/features/catalog/api/schemas';

const column = columnHelper<Brand>();

/** Every brand, in the API's order (by name). */
export function BrandsTable({ brands }: { brands: Brand[] }) {
  const t = useTranslations('products.brands');

  const columns = useMemo(
    () =>
      column.columns([
        column.accessor('logoUrl', {
          header: () => <span className="sr-only">{t('list.logo')}</span>,
          cell: (info) => {
            const url = info.getValue();
            return url ? (
              <img
                src={url}
                alt=""
                loading="lazy"
                className="size-10 rounded-field bg-white object-contain ring-2 ring-line"
              />
            ) : (
              <span aria-hidden="true" className="block size-10 rounded-field bg-tint-ciel" />
            );
          },
          meta: { className: 'w-14' },
        }),
        column.accessor('name', {
          header: t('list.name'),
          meta: { rowHeader: true, className: 'font-bold' },
        }),
        column.accessor('isActive', {
          header: t('list.status'),
          cell: (info) =>
            info.getValue() ? (
              <StatusPill tone="menthe">{t('active')}</StatusPill>
            ) : (
              <StatusPill tone="neutral">{t('inactive')}</StatusPill>
            ),
        }),
      ]),
    [t],
  );

  const table = useDataTable({ data: brands, columns, getRowId: (brand) => brand.id });

  return (
    <DataTable
      table={table}
      minWidthClass="min-w-[32rem]"
      caption={t('list.caption')}
      empty={<EmptyState className="mt-4" title={t('empty.title')} body={t('empty.body')} />}
    />
  );
}
