import { useFormContext } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import type { Locale } from '@/shared/i18n/config';
import { Field, Input, Textarea } from '@/shared/ui';
import type { TranslationsInput } from '@/features/catalog/schemas/translationsSchema';

/** Name, description and the two SEO texts of a category or a product, in one language. */
export function TranslationFields({ locale }: { locale: Locale }) {
  const t = useTranslations('products.translation');
  const tLanguages = useTranslations('languages');
  const { register, formState } = useFormContext<{ translations: TranslationsInput }>();
  const errors = formState.errors.translations?.[locale];
  const path = `translations.${locale}` as const;

  return (
    <div className="flex flex-col gap-4">
      <Field
        key={`name-${locale}`}
        label={t('name')}
        hint={locale === 'fr' ? undefined : t('optionalHint', { language: tLanguages(locale) })}
        error={errors?.name?.message}
      >
        {(control) => <Input {...control} {...register(`${path}.name`)} lang={locale} />}
      </Field>
      <Field
        key={`description-${locale}`}
        label={t('description')}
        error={errors?.description?.message}
      >
        {(control) => (
          <Textarea {...control} {...register(`${path}.description`)} lang={locale} rows={3} />
        )}
      </Field>
      <Field
        key={`metaTitle-${locale}`}
        label={t('metaTitle')}
        hint={t('metaTitleHint')}
        error={errors?.metaTitle?.message}
      >
        {(control) => <Input {...control} {...register(`${path}.metaTitle`)} lang={locale} />}
      </Field>
      <Field
        key={`metaDescription-${locale}`}
        label={t('metaDescription')}
        hint={t('metaDescriptionHint')}
        error={errors?.metaDescription?.message}
      >
        {(control) => (
          <Textarea {...control} {...register(`${path}.metaDescription`)} lang={locale} rows={2} />
        )}
      </Field>
    </div>
  );
}
