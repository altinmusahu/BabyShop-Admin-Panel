import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { locales, type Locale } from '@/shared/i18n/config';
import { isTranslated } from '../lib/productForm';
import type { ProductFormInput } from '../schemas/productSchema';
import { ToggleChip } from './ToggleChip';

type LanguageSwitchProps = {
  current: Locale;
  onChange: (locale: Locale) => void;
};

/** "Langues : FR · DE · à traduire…": which translation the name and description fields edit. */
export function LanguageSwitch({ current, onChange }: LanguageSwitchProps) {
  const t = useTranslations('products.editor');
  const tLanguages = useTranslations('languages');
  const { control } = useFormContext<ProductFormInput>();
  const translations = useWatch({ control, name: 'translations' });

  return (
    <div
      role="group"
      aria-labelledby="product-languages"
      className="flex flex-wrap items-center gap-2"
    >
      <span id="product-languages" className="mr-1 text-ui font-bold text-encre/70">
        {t('languages')}
      </span>
      {locales.map((locale) => {
        const code = locale.toUpperCase();
        const translated = isTranslated(translations[locale]);
        return (
          <ToggleChip
            key={locale}
            pressed={locale === current}
            onClick={() => {
              onChange(locale);
            }}
            title={tLanguages(locale)}
          >
            {translated ? code : t('toTranslate', { language: code })}
          </ToggleChip>
        );
      })}
    </div>
  );
}
