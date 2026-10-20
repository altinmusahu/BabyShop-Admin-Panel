import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'use-intl';
import { Card, ErrorNotice, Pagination, SearchField, Skeleton } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import { useProductsParams } from '@/features/catalog/hooks/useProductsParams';
import { ProductsTable } from './ProductsTable';

/** Search, the table and the pages; all of it lives in the URL. */
export function ProductsList() {
  const t = useTranslations('products.list');
  const locale = useLocale();
  const [params, setParams, hrefFor] = useProductsParams();
  const products = useQuery({
    ...catalogQueries.products({ ...params, locale }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-6">
      <SearchField
        label={t('searchLabel')}
        placeholder={t('searchPlaceholder')}
        value={params.q}
        onSearch={(q) => {
          setParams({ q }, { replace: true });
        }}
        className="max-w-md"
      />
      <Card padding="none" className="p-3 sm:p-6">
        {products.isPending ? (
          <Skeleton className="h-64" />
        ) : products.isError ? (
          <ErrorNotice error={products.error} onRetry={() => void products.refetch()} />
        ) : (
          <ProductsTable products={products.data.items} searched={params.q !== ''} />
        )}
      </Card>
      {products.data && (
        <Pagination
          page={params.page}
          totalPages={Math.ceil(products.data.totalCount / products.data.pageSize)}
          hrefFor={(page) => hrefFor({ page })}
        />
      )}
    </div>
  );
}
