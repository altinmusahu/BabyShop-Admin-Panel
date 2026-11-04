import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import {
  Button,
  Card,
  DataTable,
  EmptyState,
  ErrorNotice,
  Skeleton,
  useDataTable,
} from '@/shared/ui';
import { couponQueries } from '../api/queries';
import type { Coupon } from '../api/schemas';
import { CouponFormDialog } from './CouponFormDialog';
import { useCouponColumns } from './useCouponColumns';

/**
 * The shop's promo codes (GET /api/coupons), "+ Nouveau code" (POST), and per row "Modifier"
 * (PUT edit-coupon) and "Supprimer" (DELETE delete-coupon, unused codes only).
 */
export function PromoCodesManager() {
  const t = useTranslations('promoCodes');
  const coupons = useQuery(couponQueries.list());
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
        {/* Mounted while open, so every new code starts from an empty form. */}
        {creating && <CouponFormDialog open={creating} onOpenChange={setCreating} />}
      </div>
      <Card padding="none" className="p-3 sm:p-6">
        {coupons.isPending ? (
          <Skeleton className="h-60" />
        ) : coupons.isError ? (
          <ErrorNotice error={coupons.error} onRetry={() => void coupons.refetch()} />
        ) : (
          <CouponsTable coupons={coupons.data} />
        )}
      </Card>
    </div>
  );
}

function CouponsTable({ coupons }: { coupons: Coupon[] }) {
  const t = useTranslations('promoCodes');
  const columns = useCouponColumns();
  const table = useDataTable({ data: coupons, columns, getRowId: (coupon) => coupon.id });

  return (
    <DataTable
      table={table}
      minWidthClass="min-w-[64rem]"
      caption={t('list.caption')}
      empty={<EmptyState className="mt-4" title={t('empty.title')} body={t('empty.body')} />}
    />
  );
}
