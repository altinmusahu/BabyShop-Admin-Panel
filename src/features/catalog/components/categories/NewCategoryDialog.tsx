import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { FormProvider, useForm, type FieldErrors } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import type { Locale } from '@/shared/i18n/config';
import { Button, Dialog, DialogClose, DialogContent, DialogTrigger, useToast } from '@/shared/ui';
import { useCreateCategory } from '@/features/catalog/api/mutations';
import {
  categorySchema,
  emptyCategory,
  toCategoryTranslations,
  type CategoryFormInput,
  type CategoryValues,
} from '@/features/catalog/schemas/categorySchema';
import { firstTranslationError } from '@/features/catalog/schemas/translationsSchema';
import { LanguageChips } from '../LanguageChips';
import { TranslationFields } from '../TranslationFields';

/** "+ Nouvelle catégorie": one category, written in French and the other languages. */
export function NewCategoryDialog() {
  const t = useTranslations('products.categories');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [locale, setLocale] = useState<Locale>('fr');
  const create = useCreateCategory();
  const form = useForm<CategoryFormInput, unknown, CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: emptyCategory,
    shouldFocusError: false,
  });

  const close = () => {
    setOpen(false);
    form.reset(emptyCategory);
    setLocale('fr');
    create.reset();
  };

  // Only one language is on screen: show the first one with an error, then focus its field.
  const onInvalid = (errors: FieldErrors<CategoryFormInput>) => {
    const first = firstTranslationError(errors);
    if (!first) return;
    flushSync(() => {
      setLocale(first.locale);
    });
    form.setFocus(`translations.${first.locale}.${first.field}`);
  };

  const submit = form.handleSubmit((values) => {
    create.mutate(toCategoryTranslations(values), {
      onSuccess: () => {
        toast(t('created', { name: values.translations.fr.name }));
        close();
      },
    });
  }, onInvalid);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) setOpen(true);
        else close();
      }}
    >
      <DialogTrigger asChild>
        <Button>{t('new')}</Button>
      </DialogTrigger>
      <DialogContent title={t('newTitle')} description={t('newDescription')}>
        <FormProvider {...form}>
          <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
            <LanguageChips current={locale} onChange={setLocale} />
            <TranslationFields key={locale} locale={locale} />
            {create.isError && (
              <p
                role="alert"
                className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge"
              >
                {userMessage(create.error, tErrors)}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-3">
              <DialogClose asChild>
                <Button variant="ghost">{tCommon('cancel')}</Button>
              </DialogClose>
              <Button type="submit" loading={create.isPending}>
                {t('create')}
              </Button>
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
