import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';
import { Card, ErrorNotice, FilterTabs, Pagination, SearchField, Skeleton } from '@/shared/ui';
import { returnQueries } from '../api/queries';
import { useReturnsParams } from '../hooks/useReturnsParams';
import { returnTabs, returnTabSlugs } from '../lib/returnStatus';
import { ReturnsTable } from './ReturnsTable';

/** Status tabs and search on one line, the returns, the pages. */
export function ReturnsBoard() {
  const t = useTranslations('returns');
  const [params, setParams, hrefFor] = useReturnsParams();
  const returns = useQuery({
    ...returnQueries.list({ status: returnTabs[params.statut], q: params.q, page: params.page }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <FilterTabs
          label={t('tabs.label')}
          current={params.statut}
          tabs={returnTabSlugs.map((statut) => ({
            value: statut,
            label: t(`tabs.${statut}`),
            href: hrefFor({ statut }),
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
        {returns.isPending ? (
          <Skeleton className="h-80" />
        ) : returns.isError ? (
          <ErrorNotice error={returns.error} onRetry={() => void returns.refetch()} />
        ) : (
          <ReturnsTable
            rows={returns.data.items}
            searched={params.q !== '' || params.statut !== 'tous'}
          />
        )}
      </Card>
      {returns.data && (
        <Pagination
          page={params.page}
          totalPages={Math.ceil(returns.data.totalCount / returns.data.pageSize)}
          hrefFor={(page) => hrefFor({ page })}
        />
      )}
    </div>
  );
}
