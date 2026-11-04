import { useQuery } from '@tanstack/react-query';
import { Controller, useFormContext } from 'react-hook-form';
import { useLocale, useTranslations } from 'use-intl';
import { Field, Input, Select, Switch } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog';
import { ALL_CATEGORIES, type CouponFormInput } from '../schemas/couponSchema';

/** When and for whom a code works: minimum basket, category, limits, first order, dates. */
export function CouponRulesFields() {
  const t = useTranslations('promoCodes.form');
  const locale = useLocale();
  const categories = useQuery(catalogQueries.categoryTranslations(locale));
  const { control, register, formState } = useFormContext<CouponFormInput>();
  const { errors } = formState;

  return (
    <fieldset className="flex flex-col gap-5 border-t-2 border-line pt-5">
      <legend className="sr-only">{t('rules')}</legend>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label={t('minOrder')}
          hint={t('minOrderHint')}
          error={errors.minOrderAmount?.message}
        >
          {(props) => <Input {...props} {...register('minOrderAmount')} inputMode="decimal" />}
        </Field>
        <Controller
          control={control}
          name="categoryId"
          render={({ field }) => (
            <Field label={t('category')}>
              {(props) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  triggerProps={{ ...props, ref: field.ref }}
                  options={[
                    { value: ALL_CATEGORIES, label: t('allCategories') },
                    ...(categories.data ?? []).map((category) => ({
                      value: category.categoryId,
                      label: category.name,
                    })),
                  ]}
                />
              )}
            </Field>
          )}
        />
        <Field
          label={t('maxRedemptions')}
          hint={t('noLimitHint')}
          error={errors.maxRedemptions?.message}
        >
          {(props) => <Input {...props} {...register('maxRedemptions')} inputMode="numeric" />}
        </Field>
        <Field
          label={t('maxPerCustomer')}
          hint={t('noLimitHint')}
          error={errors.maxRedemptionsPerCustomer?.message}
        >
          {(props) => (
            <Input {...props} {...register('maxRedemptionsPerCustomer')} inputMode="numeric" />
          )}
        </Field>
        <Field label={t('startsAt')} hint={t('startsAtHint')} error={errors.startsAt?.message}>
          {(props) => <Input {...props} {...register('startsAt')} type="date" />}
        </Field>
        <Field label={t('endsAt')} hint={t('endsAtHint')} error={errors.endsAt?.message}>
          {(props) => <Input {...props} {...register('endsAt')} type="date" />}
        </Field>
      </div>
      <Controller
        control={control}
        name="firstOrderOnly"
        render={({ field }) => (
          <Switch
            label={t('firstOrderOnly')}
            checked={field.value}
            onCheckedChange={field.onChange}
          />
        )}
      />
    </fieldset>
  );
}
