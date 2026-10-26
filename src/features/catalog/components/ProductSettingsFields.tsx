import { useQuery } from '@tanstack/react-query';
import { Controller, useFormContext } from 'react-hook-form';
import { useLocale, useTranslations } from 'use-intl';
import { Field, Input, Select, Switch } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import { productStatuses, type ProductStatus } from '@/features/catalog/api/schemas';
import type { ProductSettingsFormInput } from '@/features/catalog/schemas/productSchema';

const isKnownStatus = (status: string): status is ProductStatus =>
  productStatuses.some((known) => known === status);

/**
 * Where the product belongs (category, brand) and how it is sold (status, VAT, labels): the fields
 * of the new-product page and of the settings dialog.
 */
export function ProductSettingsFields() {
  const t = useTranslations('products.create');
  const tStatus = useTranslations('products.status');
  const locale = useLocale();
  const categories = useQuery(catalogQueries.categoryTranslations(locale));
  const brands = useQuery(catalogQueries.brands());
  const { control, register, formState } = useFormContext<ProductSettingsFormInput>();
  const { errors } = formState;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Controller
          control={control}
          name="categoryId"
          render={({ field }) => (
            <Field label={t('category')} error={errors.categoryId?.message}>
              {(props) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  placeholder={t('choose')}
                  options={(categories.data ?? []).map((category) => ({
                    value: category.categoryId,
                    label: category.name,
                  }))}
                  triggerProps={{ ...props, ref: field.ref, onBlur: field.onBlur }}
                />
              )}
            </Field>
          )}
        />
        <Controller
          control={control}
          name="brandId"
          render={({ field }) => (
            <Field label={t('brand')} error={errors.brandId?.message}>
              {(props) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  placeholder={t('choose')}
                  options={(brands.data ?? []).map((brand) => ({
                    value: brand.id,
                    label: brand.isActive ? brand.name : t('inactiveBrand', { name: brand.name }),
                  }))}
                  triggerProps={{ ...props, ref: field.ref, onBlur: field.onBlur }}
                />
              )}
            </Field>
          )}
        />
        <Controller
          control={control}
          name="status"
          render={({ field }) => (
            <Field label={t('status')} hint={t('statusHint')}>
              {(props) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  options={[
                    ...productStatuses.map((status) => ({ value: status, label: tStatus(status) })),
                    ...(isKnownStatus(field.value)
                      ? []
                      : [{ value: field.value, label: field.value }]),
                  ]}
                  triggerProps={{ ...props, ref: field.ref }}
                />
              )}
            </Field>
          )}
        />
        <Field label={t('vatRate')} hint={t('vatRateHint')} error={errors.vatRate?.message}>
          {(props) => <Input {...props} {...register('vatRate')} inputMode="decimal" />}
        </Field>
        <Field label={t('publishedAt')} hint={t('publishedAtHint')}>
          {(props) => <Input {...props} {...register('publishedAt')} type="date" />}
        </Field>
      </div>
      <div className="flex flex-col">
        <Controller
          control={control}
          name="isOrganic"
          render={({ field }) => (
            <Switch label={t('isOrganic')} checked={field.value} onCheckedChange={field.onChange} />
          )}
        />
        <Controller
          control={control}
          name="isFeatured"
          render={({ field }) => (
            <Switch
              label={t('isFeatured')}
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          )}
        />
      </div>
    </div>
  );
}
