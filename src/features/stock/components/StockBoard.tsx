import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'use-intl';
import { toSortParam, toSorting } from '@/shared/lib/sortParam';
import { Card, ErrorNotice, FilterTabs, Pagination, SearchField, Skeleton } from '@/shared/ui';
import { stockQueries } from '../api/queries';
import { stockViews } from '../api/schemas';
import { useStockParams } from '../hooks/useStockParams';
import { StockTable } from './StockTable';

/** "Tous / Stock bas / Épuisés" and search on one line, the variants, the pages. */
export function StockBoard() {
  const t = useTranslations('stock.list');
  const locale = useLocale();
  const [params, setParams, hrefFor] = useStockParams();
  const stock = useQuery({
    ...stockQueries.list({
      view: params.vue,
      q: params.q,
      sort: params.tri,
      page: params.page,
      locale,
    }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <FilterTabs
          label={t('views.label')}
          current={params.vue}
          tabs={stockViews.map((vue) => ({
            value: vue,
            label: t(`views.${vue}`),
            href: hrefFor({ vue }),
          }))}
        />
        <SearchField
          label={t('searchLabel')}
          placeholder={t('searchPlaceholder')}
          value={params.q}
          onSearch={(q) => {
            setParams({ q }, { replace: true });
          }}
          className="w-full sm:w-80"
        />
      </div>
      <Card padding="none" className="p-3 sm:p-6">
        {stock.isPending ? (
          <Skeleton className="h-80" />
        ) : stock.isError ? (
          <ErrorNotice error={stock.error} onRetry={() => void stock.refetch()} />
        ) : (
          <StockTable
            rows={stock.data.items}
            sorting={toSorting(params.tri)}
            onSort={(sorting) => {
              setParams({ tri: toSortParam(sorting) });
            }}
            searched={params.q !== '' || params.vue !== 'tous'}
          />
        )}
      </Card>
      {stock.data && (
        <Pagination
          page={params.page}
          totalPages={Math.ceil(stock.data.totalCount / stock.data.pageSize)}
          hrefFor={(page) => hrefFor({ page })}
        />
      )}
    </div>
  );
}
