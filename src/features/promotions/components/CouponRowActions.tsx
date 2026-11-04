import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, ConfirmDialog, useToast } from '@/shared/ui';
import { useDeleteCoupon } from '../api/mutations';
import type { Coupon } from '../api/schemas';
import { CouponFormDialog } from './CouponFormDialog';

/**
 * "Modifier" and "Supprimer". A code that has been used stays: its orders point at it, so the
 * database refuses to delete it, and the button is not offered.
 */
export function CouponRowActions({ coupon }: { coupon: Coupon }) {
  const t = useTranslations('promoCodes');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const remove = useDeleteCoupon();
  const used = coupon.redemptionCount > 0;

  return (
    <div className="flex justify-end gap-2">
      <Button
        variant="ghost"
        size="sm"
        aria-label={t('editLabel', { code: coupon.code })}
        onClick={() => {
          setEditing(true);
        }}
      >
        {t('edit')}
      </Button>
      {!used && (
        <Button
          variant="ghost"
          size="sm"
          aria-label={t('deleteLabel', { code: coupon.code })}
          onClick={() => {
            remove.reset();
            setConfirming(true);
          }}
        >
          {t('delete')}
        </Button>
      )}
      {/* Mounted while open, so the form always starts from the code as listed. */}
      {editing && <CouponFormDialog coupon={coupon} open={editing} onOpenChange={setEditing} />}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t('deleteTitle', { code: coupon.code })}
        body={
          <div className="flex flex-col gap-3">
            <p>{t('deleteWarning')}</p>
            {remove.isError && (
              <p
                role="alert"
                className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge"
              >
                {userMessage(remove.error, tErrors)}
              </p>
            )}
          </div>
        }
        confirmLabel={t('deleteConfirm')}
        loading={remove.isPending}
        onConfirm={() => {
          remove.mutate(coupon.id, {
            onSuccess: () => {
              setConfirming(false);
              toast(t('deleted', { code: coupon.code }));
            },
          });
        }}
      />
    </div>
  );
}
