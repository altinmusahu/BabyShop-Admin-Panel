import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import type { Locale } from '@/shared/i18n/config';
import { Button, ConfirmDialog, useToast } from '@/shared/ui';
import { useDeleteCategory } from '@/features/catalog/api/mutations';
import type { CategoryTranslation } from '@/features/catalog/api/schemas';
import { EditCategoryDialog } from './EditCategoryDialog';

type CategoryRowActionsProps = { category: CategoryTranslation; locale: Locale };

/** "Modifier" (this language) and "Supprimer" (every language, after a warning). */
export function CategoryRowActions({ category, locale }: CategoryRowActionsProps) {
  const t = useTranslations('products.categories');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const remove = useDeleteCategory();

  return (
    <div className="flex justify-end gap-2">
      <Button
        variant="ghost"
        size="sm"
        aria-label={t('editLabel', { name: category.name })}
        onClick={() => {
          setEditing(true);
        }}
      >
        {t('edit')}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        aria-label={t('deleteLabel', { name: category.name })}
        onClick={() => {
          remove.reset();
          setConfirming(true);
        }}
      >
        {t('delete')}
      </Button>
      {editing && (
        <EditCategoryDialog
          category={category}
          locale={locale}
          open={editing}
          onOpenChange={setEditing}
        />
      )}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t('deleteTitle', { name: category.name })}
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
          remove.mutate(category.categoryId, {
            onSuccess: () => {
              setConfirming(false);
              toast(t('deleted', { name: category.name }));
            },
          });
        }}
      />
    </div>
  );
}
