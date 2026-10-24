import { useTranslations } from 'use-intl';
import { locales, type Locale } from '@/shared/i18n/config';
import { ToggleChip } from './ToggleChip';

/** FR · DE · EN · IT: which language the translation fields below edit. */
export function LanguageChips({
  current,
  onChange,
}: {
  current: Locale;
  onChange: (l: Locale) => void;
}) {
  const t = useTranslations('products.translation');
  const tLanguages = useTranslations('languages');

  return (
    <div role="group" aria-label={t('languages')} className="flex flex-wrap gap-2">
      {locales.map((code) => (
        <ToggleChip
          key={code}
          pressed={code === current}
          title={tLanguages(code)}
          onClick={() => {
            onChange(code);
          }}
        >
          {code.toUpperCase()}
        </ToggleChip>
      ))}
    </div>
  );
}
