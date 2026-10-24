import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { FormProvider, useForm, type FieldErrors } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { locales, type Locale } from '@/shared/i18n/config';
import { Button, Dialog, DialogClose, DialogContent, DialogTrigger, useToast } from '@/shared/ui';
import { useCreateCategory } from '@/features/catalog/api/mutations';
import {
  categorySchema,
  emptyCategory,
  toCategoryTranslations,
  type CategoryFormInput,
  type CategoryValues,
} from '@/features/catalog/schemas/categorySchema';
import { ToggleChip } from '../ToggleChip';
import { CategoryFields } from './CategoryFields';

const FIELDS = ['name', 'description', 'metaTitle', 'metaDescription'] as const;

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
    const failing = locales.find((code) => errors.translations?.[code]);
    if (!failing) return;
    const field = FIELDS.find((name) => errors.translations?.[failing]?.[name]) ?? 'name';
    flushSync(() => {
      setLocale(failing);
    });
    form.setFocus(`translations.${failing}.${field}`);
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
            <CategoryFields key={locale} locale={locale} />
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

function LanguageChips({ current, onChange }: { current: Locale; onChange: (l: Locale) => void }) {
  const t = useTranslations('products.categories.form');
  const tLanguages = useTranslations('languages');

  return (
    <div role="group" aria-label={t('languages')} className="flex flex-wrap gap-2">
      {locales.map((code) => (
        <ToggleChip
          key={code}
          pressed={code === current}
          title={tLanguages(code)}
          onClick={() => {
            onChange(code);
          }}
        >
          {code.toUpperCase()}
        </ToggleChip>
      ))}
    </div>
  );
}
