import { useFormContext } from 'react-hook-form';
import { useFormatter, useTranslations } from 'use-intl';
import { Card, CardTitle, Field, Input } from '@/shared/ui';
import type { ProductFormInput } from '@/features/catalog/schemas/productSchema';

/** Price and compare-at price, with the VAT rate the API applies. */
export function PriceCard({ vatRate }: { vatRate: number }) {
  const t = useTranslations('products.editor');
  const format = useFormatter();
  const { register, formState } = useFormContext<ProductFormInput>();
  const { errors } = formState;

  return (
    <Card className="flex flex-col gap-4">
      <CardTitle>{t('priceTitle')}</CardTitle>
      <Field label={t('price')} error={errors.price?.message}>
        {(control) => <Input {...control} {...register('price')} inputMode="decimal" />}
      </Field>
      <Field label={t('compareAtPrice')} error={errors.compareAtPrice?.message}>
        {(control) => (
          <Input {...control} {...register('compareAtPrice')} inputMode="decimal" placeholder="—" />
        )}
      </Field>
      <p className="text-small text-encre/75">
        {t('vatNote', {
          rate: format.number(vatRate, { style: 'percent', maximumFractionDigits: 1 }),
        })}
      </p>
    </Card>
  );
}
