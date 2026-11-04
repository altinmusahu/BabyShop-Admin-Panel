import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, ConfirmDialog, useToast } from '@/shared/ui';
import { useDeleteAgeRange } from '@/features/catalog/api/mutations';
import type { AgeRange } from '@/features/catalog/api/schemas';
import { AgeFormDialog } from './AgeFormDialog';

/**
 * "Modifier" and "Supprimer". Deleting a range clears it from the variants that use it (the
 * database sets their age to none), which the warning says.
 */
export function AgeRowActions({ age }: { age: AgeRange }) {
  const t = useTranslations('products.ages');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const remove = useDeleteAgeRange();
  const name = age.label ?? age.code;

  return (
    <div className="flex justify-end gap-2">
      <Button
        variant="ghost"
        size="sm"
        aria-label={t('editLabel', { name })}
        onClick={() => {
          setEditing(true);
        }}
      >
        {t('edit')}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        aria-label={t('deleteLabel', { name })}
        onClick={() => {
          remove.reset();
          setConfirming(true);
        }}
      >
        {t('delete')}
      </Button>
      {/* Mounted while open, so the form always starts from the range as listed. */}
      {editing && <AgeFormDialog age={age} open={editing} onOpenChange={setEditing} />}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t('deleteTitle', { name })}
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
          remove.mutate(age.id, {
            onSuccess: () => {
              setConfirming(false);
              toast(t('deleted', { name }));
            },
          });
        }}
      />
    </div>
  );
}
