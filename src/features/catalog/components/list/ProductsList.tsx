import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import {
  buttonVariants,
  Card,
  ErrorNotice,
  Field,
  Pagination,
  Select,
  Skeleton,
} from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import { useProductsParams } from '@/features/catalog/hooks/useProductsParams';
import { ProductsTable } from './ProductsTable';

/** A Select needs a value for "every category"; the URL keeps it empty. */
const ALL = 'toutes';

/** The category filter, the table and the pages; all of it lives in the URL. */
export function ProductsList() {
  const t = useTranslations('products.list');
  const locale = useLocale();
  const [params, setParams, hrefFor] = useProductsParams();
  const categories = useQuery(catalogQueries.categoryTranslations(locale));
  const products = useQuery({
    ...catalogQueries.products({ categoryId: params.categorie, page: params.page, locale }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Field label={t('categoryFilter')} className="w-full max-w-xs">
          {(control) => (
            <Select
              value={params.categorie || ALL}
              onValueChange={(value) => {
                setParams({ categorie: value === ALL ? '' : value }, { replace: true });
              }}
              options={[
                { value: ALL, label: t('allCategories') },
                ...(categories.data ?? []).map((category) => ({
                  value: category.categoryId,
                  label: category.name,
                })),
              ]}
              triggerProps={control}
            />
          )}
        </Field>
        <Link to="/produits/nouveau" className={buttonVariants()}>
          {t('new')}
        </Link>
      </div>
      <Card padding="none" className="p-3 sm:p-6">
        {products.isPending ? (
          <Skeleton className="h-64" />
        ) : products.isError ? (
          <ErrorNotice error={products.error} onRetry={() => void products.refetch()} />
        ) : (
          <ProductsTable products={products.data.items} filtered={params.categorie !== ''} />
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
