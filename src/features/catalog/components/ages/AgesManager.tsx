import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button, Card, ErrorNotice, Skeleton } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import { AgeFormDialog } from './AgeFormDialog';
import { AgesTable } from './AgesTable';

/**
 * The shop's age ranges (GET /api/age-ranges), "+ Nouvelle tranche d'âge" (POST), and per row
 * "Modifier" (PUT edit-age-range) and "Supprimer" (DELETE delete-age-range).
 */
export function AgesManager() {
  const t = useTranslations('products.ages');
  const ages = useQuery(catalogQueries.ageRanges());
  const [creating, setCreating] = useState(false);
  const nextSortOrder = Math.max(0, ...(ages.data ?? []).map((age) => age.sortOrder)) + 1;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <Button
          disabled={!ages.isSuccess}
          onClick={() => {
            setCreating(true);
          }}
        >
          {t('new')}
        </Button>
        {/* Mounted while open, so every new range starts from an empty form. */}
        {creating && (
          <AgeFormDialog nextSortOrder={nextSortOrder} open={creating} onOpenChange={setCreating} />
        )}
      </div>
      <Card padding="none" className="p-3 sm:px-4 sm:py-5">
        {ages.isPending ? (
          <Skeleton className="h-60" />
        ) : ages.isError ? (
          <ErrorNotice error={ages.error} onRetry={() => void ages.refetch()} />
        ) : (
          <AgesTable ages={ages.data} />
        )}
      </Card>
    </div>
  );
}
