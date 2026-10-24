import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button, Card, ErrorNotice, Skeleton } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import { BrandFormDialog } from './BrandFormDialog';
import { BrandsTable } from './BrandsTable';

/** The shop's brands, and "+ Nouvelle marque". */
export function BrandsManager() {
  const t = useTranslations('products.brands');
  const brands = useQuery(catalogQueries.brands());
  const [creating, setCreating] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <Button
          onClick={() => {
            setCreating(true);
          }}
        >
          {t('new')}
        </Button>
        {/* Mounted while open, so every new brand starts from an empty form. */}
        {creating && <BrandFormDialog open={creating} onOpenChange={setCreating} />}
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
