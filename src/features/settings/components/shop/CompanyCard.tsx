import { useTranslations } from 'use-intl';
import type { ShopFormInput } from '@/features/settings/schemas/shopForm';
import { TextField } from '../common/fields';
import { FieldGrid, SettingsCard } from '../common/SettingsCard';

const Text = TextField<ShopFormInput>;

/** The legal entity: legal notice, terms and every invoice. */
export function CompanyCard() {
  const t = useTranslations('settings.shop.company');

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <FieldGrid>
        <Text name="company.legalName" label={t('legalName')} autoComplete="organization" />
        <Text
          name="company.ideNumber"
          label={t('ideNumber')}
          placeholder={t('ideNumberPlaceholder')}
          spellCheck={false}
        />
      </FieldGrid>
      <div className="grid gap-5 sm:grid-cols-[minmax(0,2fr)_7rem_minmax(0,1fr)]">
        <Text
          name="company.street"
          label={t('street')}
          placeholder={t('streetPlaceholder')}
          autoComplete="street-address"
        />
        <Text
          name="company.postalCode"
          label={t('postalCode')}
          placeholder={t('postalCodePlaceholder')}
          inputMode="numeric"
          autoComplete="postal-code"
        />
        <Text
          name="company.city"
          label={t('city')}
          placeholder={t('cityPlaceholder')}
          autoComplete="address-level2"
        />
      </div>
      <Text
        name="company.shippingAddress"
        label={t('shippingAddress')}
        hint={t('shippingAddressHint')}
        placeholder={t('shippingAddressPlaceholder')}
      />
    </SettingsCard>
  );
}
