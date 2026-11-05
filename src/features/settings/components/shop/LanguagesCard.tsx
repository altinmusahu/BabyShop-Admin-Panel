import { useId } from 'react';
import { useController } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { ToggleChip } from '@/shared/ui';
import { shopLanguages } from '@/features/settings/api/schemas';
import type { ShopFormInput } from '@/features/settings/schemas/shopForm';
import { SelectField, SwitchField } from '../common/fields';
import { Rows, SettingsCard } from '../common/SettingsCard';

const Select = SelectField<ShopFormInput>;
const Toggle = SwitchField<ShopFormInput>;
/** French is the shop's reference language: always on. */
const DEFAULT_LANGUAGE = 'fr';

/** Languages offered to customers, Swiss formats for prices and dates. */
export function LanguagesCard() {
  const t = useTranslations('settings.shop.locale');
  const tLanguages = useTranslations('languages');
  const labelId = useId();
  const { field } = useController<ShopFormInput, 'languages'>({ name: 'languages' });

  const toggle = (language: (typeof shopLanguages)[number]) => {
    const active = field.value.includes(language);
    // Kept in the shop's order (fr, de, en, it), whatever order they were turned on.
    field.onChange(
      shopLanguages.filter((value) => (value === language ? !active : field.value.includes(value))),
    );
  };

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <span id={labelId} className="text-ui font-bold">
          {t('activeLanguages')}
        </span>
        <div role="group" aria-labelledby={labelId} className="flex flex-wrap gap-2">
          {shopLanguages.map((language) =>
            language === DEFAULT_LANGUAGE ? (
              <ToggleChip key={language} pressed aria-disabled="true">
                {t('defaultLanguage', { language: tLanguages(language) })}
              </ToggleChip>
            ) : (
              <ToggleChip
                key={language}
                pressed={field.value.includes(language)}
                onClick={() => {
                  toggle(language);
                }}
              >
                {tLanguages(language)}
              </ToggleChip>
            ),
          )}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <Select
          name="currency"
          label={t('currency')}
          options={[{ value: 'CHF', label: t('chf') }]}
        />
        <Select
          name="timeZone"
          label={t('timeZone')}
          options={[{ value: 'Europe/Zurich', label: 'Europe/Zurich' }]}
        />
        <Select
          name="numberFormat"
          label={t('format')}
          options={[{ value: 'ch', label: t('swissFormat') }]}
        />
      </div>
      <Rows>
        <Toggle
          name="roundToFiveCents"
          label={t('roundToFiveCents')}
          description={t('roundToFiveCentsHint')}
        />
        <Toggle
          name="detectBrowserLanguage"
          label={t('detectBrowserLanguage')}
          description={t('detectBrowserLanguageHint')}
        />
      </Rows>
    </SettingsCard>
  );
}
