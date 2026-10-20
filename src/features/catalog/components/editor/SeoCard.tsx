import { useFormContext } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { Card, CardTitle, Field, Input } from '@/shared/ui';
import type { ProductFormInput } from '@/features/catalog/schemas/productSchema';

/** The product's address in the shop and its title in Google results (French reference). */
export function SeoCard() {
  const t = useTranslations('products.editor');
  const { register, formState } = useFormContext<ProductFormInput>();
  const { errors } = formState;

  return (
    <Card className="flex flex-col gap-4">
      <CardTitle>{t('seoTitle')}</CardTitle>
      <Field label={t('slug')} hint={t('slugHint')} error={errors.slug?.message}>
        {(control) => <Input {...control} {...register('slug')} spellCheck={false} />}
      </Field>
      <Field label={t('metaTitle')} error={errors.translations?.fr?.metaTitle?.message}>
        {(control) => <Input {...control} {...register('translations.fr.metaTitle')} lang="fr" />}
      </Field>
    </Card>
  );
}
