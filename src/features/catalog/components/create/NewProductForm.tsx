import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { FormProvider, useForm, type FieldErrors } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import type { Locale } from '@/shared/i18n/config';
import { Button, buttonVariants, Card, CardTitle, useToast } from '@/shared/ui';
import { useCreateProduct } from '@/features/catalog/api/mutations';
import {
  emptyProduct,
  productSchema,
  toNewProduct,
  type ProductFormInput,
  type ProductValues,
} from '@/features/catalog/schemas/productSchema';
import { firstTranslationError } from '@/features/catalog/schemas/translationsSchema';
import { LanguageChips } from '../LanguageChips';
import { TranslationFields } from '../TranslationFields';
import { ProductSettingsFields } from '../ProductSettingsFields';

/** Fields outside the translations, in screen order, for focusing the first error. */
const SETTINGS = ['categoryId', 'brandId', 'status', 'vatRate', 'publishedAt'] as const;

/**
 * "Nouveau produit": classification and texts. Variants and images come next, on the product's
 * page, since each of them belongs to the saved product.
 */
export function NewProductForm() {
  const t = useTranslations('products.create');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const navigate = useNavigate();
  const [locale, setLocale] = useState<Locale>('fr');
  const create = useCreateProduct();
  const form = useForm<ProductFormInput, unknown, ProductValues>({
    resolver: zodResolver(productSchema),
    defaultValues: emptyProduct,
    shouldFocusError: false,
  });

  const onInvalid = (errors: FieldErrors<ProductFormInput>) => {
    const setting = SETTINGS.find((name) => errors[name]);
    if (setting) {
      form.setFocus(setting);
      return;
    }
    const first = firstTranslationError(errors);
    if (!first) return;
    flushSync(() => {
      setLocale(first.locale);
    });
    form.setFocus(`translations.${first.locale}.${first.field}`);
  };

  const submit = form.handleSubmit((values) => {
    create.mutate(toNewProduct(values), {
      onSuccess: ({ id }) => {
        toast(t('created', { name: values.translations.fr.name }));
        void navigate(`/produits/${id}`);
      },
    });
  }, onInvalid);

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-6">
        <Card className="flex flex-col gap-5">
          <CardTitle>{t('settingsTitle')}</CardTitle>
          <ProductSettingsFields />
        </Card>
        <Card className="flex flex-col gap-5">
          <CardTitle>{t('contentTitle')}</CardTitle>
          <LanguageChips current={locale} onChange={setLocale} />
          <TranslationFields key={locale} locale={locale} />
        </Card>
        {create.isError && (
          <p role="alert" className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge">
            {userMessage(create.error, tErrors)}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-3">
          <Link to="/produits" className={buttonVariants({ variant: 'ghost' })}>
            {t('cancel')}
          </Link>
          <Button type="submit" loading={create.isPending}>
            {t('submit')}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
