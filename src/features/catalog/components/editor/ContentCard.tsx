import { useFormContext } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import type { Locale } from '@/shared/i18n/config';
import { Card, Field, Input, Textarea } from '@/shared/ui';
import type { ProductFormInput } from '@/features/catalog/schemas/productSchema';
import { LanguageSwitch } from '../LanguageSwitch';

type ContentCardProps = {
  /** The translation being edited; the editor owns it so a failed save can switch to French. */
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
};

/** Name and description, in the language picked under them. */
export function ContentCard({ locale, onLocaleChange }: ContentCardProps) {
  const t = useTranslations('products.editor');
  const tLanguages = useTranslations('languages');
  const { register, formState } = useFormContext<ProductFormInput>();
  const errors = formState.errors.translations?.[locale];

  return (
    <Card className="flex flex-col gap-6">
      <Field
        key={`name-${locale}`}
        label={t('name')}
        hint={locale === 'fr' ? undefined : t('translationHint', { language: tLanguages(locale) })}
        error={errors?.name?.message}
      >
        {(control) => (
          <Input {...control} {...register(`translations.${locale}.name`)} lang={locale} />
        )}
      </Field>
      <Field key={`description-${locale}`} label={t('description')}>
        {(control) => (
          <Textarea
            {...control}
            {...register(`translations.${locale}.description`)}
            lang={locale}
            rows={4}
          />
        )}
      </Field>
      <LanguageSwitch current={locale} onChange={onLocaleChange} />
    </Card>
  );
}
