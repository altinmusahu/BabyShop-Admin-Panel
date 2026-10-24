import { useQuery } from '@tanstack/react-query';
import { Card, ErrorNotice, Skeleton } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import { BrandsTable } from './BrandsTable';
import { NewBrandDialog } from './NewBrandDialog';

/** The shop's brands, and "+ Nouvelle marque". */
export function BrandsManager() {
  const brands = useQuery(catalogQueries.brands());

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <NewBrandDialog />
      </div>
      <Card padding="none" className="p-3 sm:px-4 sm:py-5">
        {brands.isPending ? (
          <Skeleton className="h-60" />
        ) : brands.isError ? (
          <ErrorNotice error={brands.error} onRetry={() => void brands.refetch()} />
        ) : (
          <BrandsTable brands={brands.data} />
        )}
      </Card>
    </div>
  );
}
