import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';
import { toSortParam, toSorting } from '@/shared/lib/sortParam';
import { Card, ErrorNotice, FilterTabs, Pagination, SearchField, Skeleton } from '@/shared/ui';
import { customersQueries } from '../api/queries';
import { customerSegments } from '../api/schemas';
import { useCustomersParams } from '../hooks/useCustomersParams';
import { CustomersTable } from './CustomersTable';

/** Segments and search on one line, the list, and why the stage matters. */
export function CustomersDirectory() {
  const t = useTranslations('customers');
  const [params, setParams, hrefFor] = useCustomersParams();
  const customers = useQuery({
    ...customersQueries.list({
      segment: params.segment,
      q: params.q,
      sort: params.tri,
      page: params.page,
    }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <FilterTabs
          label={t('segments.label')}
          current={params.segment}
          tabs={customerSegments.map((segment) => ({
            value: segment,
            label: t(`segments.${segment}`),
            href: hrefFor({ segment }),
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
        {customers.isPending ? (
          <Skeleton className="h-80" />
        ) : customers.isError ? (
          <ErrorNotice error={customers.error} onRetry={() => void customers.refetch()} />
        ) : (
          <CustomersTable
            customers={customers.data.items}
            sorting={toSorting(params.tri)}
            onSort={(sorting) => {
              setParams({ tri: toSortParam(sorting) });
            }}
            searched={params.q !== '' || params.segment !== 'tous'}
          />
        )}
      </Card>
      {customers.data && (
        <Pagination
          page={params.page}
          totalPages={Math.ceil(customers.data.totalCount / customers.data.pageSize)}
          hrefFor={(page) => hrefFor({ page })}
        />
      )}
      <p className="text-ui text-encre/80">{t('footnote')}</p>
    </div>
  );
}
