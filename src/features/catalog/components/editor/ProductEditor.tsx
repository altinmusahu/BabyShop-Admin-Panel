import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import type { Locale } from '@/shared/i18n/config';
import { useToast } from '@/shared/ui';
import { useSaveProduct } from '@/features/catalog/api/mutations';
import type { ProductDetail } from '@/features/catalog/api/schemas';
import { toFormInput, toProductInput } from '@/features/catalog/lib/productForm';
import {
  productSchema,
  type ProductFormInput,
  type ProductFormValues,
} from '@/features/catalog/schemas/productSchema';
import { ClassificationCard } from './ClassificationCard';
import { ContentCard } from './ContentCard';
import { ImagesCard } from './ImagesCard';
import { PriceCard } from './PriceCard';
import { ProductHeader } from './ProductHeader';
import { SeoCard } from './SeoCard';
import { VariantsCard } from './VariantsCard';

const FORM_ID = 'product-editor';

/** The product page of the design: content and media on the left, price and filing on the right. */
export function ProductEditor({ product }: { product: ProductDetail }) {
  const t = useTranslations('products.editor');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const save = useSaveProduct(product.id);
  const [locale, setLocale] = useState<Locale>('fr');
  const form = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: toFormInput(product),
  });

  const submit = form.handleSubmit(
    (values) => {
      save.mutate(toProductInput(values), {
        onSuccess: () => {
          form.reset(form.getValues());
          toast(t('saved'));
        },
        onError: (error) => {
          toast(userMessage(error, tErrors));
        },
      });
    },
    (errors) => {
      // The French name is required: show that tab so the field can take focus.
      if (errors.translations?.fr?.name && locale !== 'fr') {
        setLocale('fr');
        requestAnimationFrame(() => {
          form.setFocus('translations.fr.name');
        });
      }
    },
  );

  return (
    <FormProvider {...form}>
      <form
        id={FORM_ID}
        noValidate
        onSubmit={(event) => void submit(event)}
        className="flex flex-col gap-6"
      >
        <ProductHeader product={product} formId={FORM_ID} saving={save.isPending} />
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
          <div className="flex min-w-0 flex-col gap-6">
            <ContentCard locale={locale} onLocaleChange={setLocale} />
            <ImagesCard productId={product.id} images={product.images} />
            <VariantsCard productId={product.id} variants={product.variants} />
          </div>
          <div className="flex min-w-0 flex-col gap-6">
            <PriceCard vatRate={product.vatRate} />
            <ClassificationCard />
            <SeoCard />
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
