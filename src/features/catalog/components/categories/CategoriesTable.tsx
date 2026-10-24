import { useMemo } from 'react';
import { useTranslations } from 'use-intl';
import { columnHelper, DataTable, EmptyState, useDataTable } from '@/shared/ui';
import type { CategoryTranslation } from '@/features/catalog/api/schemas';
import type { Locale } from '@/shared/i18n/config';
import { CategoryRowActions } from './CategoryRowActions';

const column = columnHelper<CategoryTranslation>();
const orDash = (value: string | null) => value ?? '—';

/** The categories as one language writes them, in the order the API gives. */
export function CategoriesTable({
  categories,
  language,
}: {
  categories: CategoryTranslation[];
  language: Locale;
}) {
  const t = useTranslations('products.categories');
  const tLanguages = useTranslations('languages');

  const columns = useMemo(
    () =>
      column.columns([
        column.accessor('name', {
          header: t('list.name'),
          meta: { rowHeader: true, className: 'font-bold' },
        }),
        column.accessor('description', {
          header: t('list.description'),
          cell: (info) => orDash(info.getValue()),
        }),
        column.accessor('metaTitle', {
          header: t('list.metaTitle'),
          cell: (info) => orDash(info.getValue()),
        }),
        column.accessor('metaDescription', {
          header: t('list.metaDescription'),
          cell: (info) => orDash(info.getValue()),
        }),
        column.display({
          id: 'actions',
          header: () => <span className="sr-only">{t('list.actions')}</span>,
          cell: ({ row }) => <CategoryRowActions category={row.original} locale={language} />,
        }),
      ]),
    [t, language],
  );

  const table = useDataTable({
    data: categories,
    columns,
    getRowId: (category) => category.categoryTranslationId,
  });

  return (
    <DataTable
      table={table}
      minWidthClass="min-w-[40rem]"
      caption={t('list.caption', { language: tLanguages(language) })}
      empty={<EmptyState className="mt-4" title={t('empty.title')} body={t('empty.body')} />}
    />
  );
}
