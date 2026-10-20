import { useQuery } from '@tanstack/react-query';
import { Controller, useFormContext } from 'react-hook-form';
import { useLocale, useTranslations } from 'use-intl';
import { Card, CardTitle, Field, Select } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import type { ProductFormInput } from '@/features/catalog/schemas/productSchema';
import { ToggleChip } from '../ToggleChip';
import { TagEditor } from './TagEditor';

/** Category, age ranges and tags: where the product appears in the shop. */
export function ClassificationCard() {
  const t = useTranslations('products.editor');
  const locale = useLocale();
  const { control, formState } = useFormContext<ProductFormInput>();
  const categories = useQuery(catalogQueries.categories(locale));
  const ageRanges = useQuery(catalogQueries.ageRanges(locale));

  const categoryOptions = (categories.data ?? []).map((category) => ({
    value: category.id,
    label: category.parent ? `${category.parent} › ${category.label}` : category.label,
  }));

  return (
    <Card className="flex flex-col gap-5">
      <CardTitle>{t('classificationTitle')}</CardTitle>
      <Field label={t('category')} error={formState.errors.categoryId?.message}>
        {(fieldControl) => (
          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => (
              <Select
                options={categoryOptions}
                value={field.value}
                onValueChange={field.onChange}
                triggerProps={{ ...fieldControl, ref: field.ref, onBlur: field.onBlur }}
              />
            )}
          />
        )}
      </Field>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 px-1 text-ui font-bold">{t('ages')}</legend>
        <Controller
          control={control}
          name="ageRangeIds"
          render={({ field }) => (
            <div className="flex flex-wrap gap-2">
              {(ageRanges.data ?? []).map((range) => {
                const pressed = field.value.includes(range.id);
                return (
                  <ToggleChip
                    key={range.id}
                    pressed={pressed}
                    onClick={() => {
                      field.onChange(
                        pressed
                          ? field.value.filter((id) => id !== range.id)
                          : [...field.value, range.id],
                      );
                    }}
                  >
                    {range.label}
                  </ToggleChip>
                );
              })}
            </div>
          )}
        />
      </fieldset>

      <TagEditor />
    </Card>
  );
}
