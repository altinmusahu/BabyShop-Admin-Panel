import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { ApiError, userMessage } from '@/shared/api/errors';
import { Button, ConfirmDialog, useToast } from '@/shared/ui';
import { useDeleteBrand, useUpdateBrand } from '@/features/catalog/api/mutations';
import type { Brand } from '@/features/catalog/api/schemas';
import { BrandFormDialog } from './BrandFormDialog';

/**
 * "Modifier" and "Supprimer". The API refuses to delete a brand that still has products (400):
 * the warning then offers to deactivate it instead.
 */
export function BrandRowActions({ brand }: { brand: Brand }) {
  const t = useTranslations('products.brands');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const remove = useDeleteBrand();
  const deactivate = useUpdateBrand();
  const hasProducts = remove.error instanceof ApiError && remove.error.status === 400;

  const openConfirm = () => {
    remove.reset();
    deactivate.reset();
    setConfirming(true);
  };

  return (
    <div className="flex justify-end gap-2">
      <Button
        variant="ghost"
        size="sm"
        aria-label={t('editLabel', { name: brand.name })}
        onClick={() => {
          setEditing(true);
        }}
      >
        {t('edit')}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        aria-label={t('deleteLabel', { name: brand.name })}
        onClick={openConfirm}
      >
        {t('delete')}
      </Button>
      {editing && <BrandFormDialog brand={brand} open={editing} onOpenChange={setEditing} />}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t('deleteTitle', { name: brand.name })}
        body={
          <div className="flex flex-col gap-3">
            <p>{t('deleteWarning')}</p>
            {(remove.isError || deactivate.isError) && (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-field bg-tint-rouge px-4 py-3"
              >
                <p className="font-bold text-rouge">
                  {userMessage(deactivate.error ?? remove.error, tErrors)}
                </p>
                {hasProducts && brand.isActive && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="self-start bg-white"
                    loading={deactivate.isPending}
                    onClick={() => {
                      // Same name and slug, logo unchanged: only the brand goes offline.
                      deactivate.mutate(
                        { ...brand, isActive: false, removeLogo: false, logo: null },
                        {
                          onSuccess: () => {
                            setConfirming(false);
                            toast(t('deactivated', { name: brand.name }));
                          },
                        },
                      );
                    }}
                  >
                    {t('deactivateInstead')}
                  </Button>
                )}
              </div>
            )}
          </div>
        }
        confirmLabel={t('deleteConfirm')}
        loading={remove.isPending}
        onConfirm={() => {
          remove.mutate(brand.id, {
            onSuccess: () => {
              setConfirming(false);
              toast(t('deleted', { name: brand.name }));
            },
          });
        }}
      />
    </div>
  );
}
