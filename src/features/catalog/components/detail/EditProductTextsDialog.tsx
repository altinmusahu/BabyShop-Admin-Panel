import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import type { Locale } from '@/shared/i18n/config';
import { Button, Dialog, DialogClose, DialogContent, useToast } from '@/shared/ui';
import { useSaveProductTranslation } from '@/features/catalog/api/mutations';
import type { ProductDetail } from '@/features/catalog/api/schemas';
import {
  productTextsSchema,
  textsFormFor,
  toProductTranslation,
  type ProductTextsFormInput,
  type ProductTextsValues,
} from '@/features/catalog/schemas/productSchema';
import { TranslationFields } from '../TranslationFields';

type EditProductTextsDialogProps = {
  product: ProductDetail;
  locale: Locale;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Name, description and SEO texts in one language; adds the language when it is missing. */
export function EditProductTextsDialog({
  product,
  locale,
  open,
  onOpenChange,
}: EditProductTextsDialogProps) {
  const t = useTranslations('products.detail');
  const tLanguages = useTranslations('languages');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const save = useSaveProductTranslation(product.productId, locale);
  const schema = useMemo(() => productTextsSchema(locale), [locale]);
  const form = useForm<ProductTextsFormInput, unknown, ProductTextsValues>({
    resolver: zodResolver(schema),
    defaultValues: textsFormFor(locale, product),
  });
  const language = tLanguages(locale);
  const translating = product.name === null;

  const submit = form.handleSubmit((values) => {
    save.mutate(toProductTranslation(values, locale), {
      onSuccess: () => {
        toast(t('textsSaved', { language }));
        onOpenChange(false);
      },
    });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={translating ? t('translateTitle', { language }) : t('editTextsTitle', { language })}
        description={t('editTextsDescription', { language })}
      >
        <FormProvider {...form}>
          <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
            <TranslationFields locale={locale} />
            {save.isError && (
              <p
                role="alert"
                className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge"
              >
                {userMessage(save.error, tErrors)}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-3">
              <DialogClose asChild>
                <Button variant="ghost">{tCommon('cancel')}</Button>
              </DialogClose>
              <Button type="submit" loading={save.isPending}>
                {t('save')}
              </Button>
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
