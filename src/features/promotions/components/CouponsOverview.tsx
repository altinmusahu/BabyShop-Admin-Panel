import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button, DataTable, EmptyState, ErrorNotice, Skeleton, useDataTable } from '@/shared/ui';
import { couponQueries } from '../api/queries';
import type { Coupon } from '../api/schemas';
import { CouponFormDialog } from './CouponFormDialog';
import { useCouponColumns } from './useCouponColumns';

/**
 * The promo codes in short (code, discount, conditions, uses, status) with "+ Nouveau code", for
 * a page that is about something else. The full list with editing is /codes-promo.
 */
export function CouponsOverview() {
  const t = useTranslations('promoCodes');
  const coupons = useQuery(couponQueries.list());
  const [creating, setCreating] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button
          size="sm"
          onClick={() => {
            setCreating(true);
          }}
        >
          {t('new')}
        </Button>
        {creating && <CouponFormDialog open={creating} onOpenChange={setCreating} />}
      </div>
      {coupons.isPending ? (
        <Skeleton className="h-40" />
      ) : coupons.isError ? (
        <ErrorNotice error={coupons.error} onRetry={() => void coupons.refetch()} />
      ) : (
        <CompactTable coupons={coupons.data} />
      )}
    </div>
  );
}

function CompactTable({ coupons }: { coupons: Coupon[] }) {
  const t = useTranslations('promoCodes');
  const columns = useCouponColumns({ compact: true });
  const table = useDataTable({ data: coupons, columns, getRowId: (coupon) => coupon.id });

  return (
    <DataTable
      table={table}
      caption={t('list.caption')}
      empty={<EmptyState className="mt-4" title={t('empty.title')} body={t('empty.body')} />}
    />
  );
}
