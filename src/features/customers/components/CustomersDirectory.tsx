import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';
import { toSortParam, toSorting } from '@/shared/lib/sortParam';
import { Card, ErrorNotice, FilterTabs, Pagination, SearchField, Skeleton } from '@/shared/ui';
import { customersQueries } from '../api/queries';
import { customerStatusTabs } from '../api/schemas';
import { useCustomersParams } from '../hooks/useCustomersParams';
import { CustomersTable } from './CustomersTable';

/** Status tabs and search on one line, the list, the pages. Staff and admins are not listed. */
export function CustomersDirectory() {
  const t = useTranslations('customers');
  const [params, setParams, hrefFor] = useCustomersParams();
  const customers = useQuery({
    ...customersQueries.list({
      status: params.statut,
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
          label={t('tabs.label')}
          current={params.statut}
          tabs={customerStatusTabs.map((statut) => ({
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
            searched={params.q !== '' || params.statut !== 'tous'}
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
    </div>
  );
}
