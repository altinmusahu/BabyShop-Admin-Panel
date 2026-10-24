import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import type { Locale } from '@/shared/i18n/config';
import { Button, Dialog, DialogClose, DialogContent, useToast } from '@/shared/ui';
import { useUpdateCategory } from '@/features/catalog/api/mutations';
import type { CategoryTranslation } from '@/features/catalog/api/schemas';
import {
  categoryFormFor,
  editCategorySchema,
  type CategoryFormInput,
} from '@/features/catalog/schemas/categorySchema';
import { TranslationFields } from '../TranslationFields';

type EditCategoryDialogProps = {
  category: CategoryTranslation;
  locale: Locale;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** "Modifier": this category in this language only; the other languages are left as they are. */
export function EditCategoryDialog({
  category,
  locale,
  open,
  onOpenChange,
}: EditCategoryDialogProps) {
  const t = useTranslations('products.categories');
  const tLanguages = useTranslations('languages');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const update = useUpdateCategory();
  const schema = useMemo(() => editCategorySchema(locale), [locale]);
  const form = useForm<CategoryFormInput>({
    resolver: zodResolver(schema),
    defaultValues: categoryFormFor(locale, category),
  });

  const submit = form.handleSubmit((values) => {
    const texts = values.translations[locale];
    update.mutate(
      {
        categoryTranslationId: category.categoryTranslationId,
        name: texts.name,
        // Empty texts are stored as null, as when the category was created.
        description: texts.description || null,
        metaTitle: texts.metaTitle || null,
        metaDescription: texts.metaDescription || null,
      },
      {
        onSuccess: () => {
          toast(t('updated', { name: texts.name }));
          onOpenChange(false);
        },
      },
    );
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={t('editTitle', { name: category.name })}
        description={t('editDescription', { language: tLanguages(locale) })}
      >
        <FormProvider {...form}>
          <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
            <TranslationFields locale={locale} />
            {update.isError && (
              <p
                role="alert"
                className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge"
              >
                {userMessage(update.error, tErrors)}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-3">
              <DialogClose asChild>
                <Button variant="ghost">{tCommon('cancel')}</Button>
              </DialogClose>
              <Button type="submit" loading={update.isPending}>
                {t('save')}
              </Button>
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
