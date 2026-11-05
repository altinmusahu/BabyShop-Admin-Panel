import { useTranslations } from 'use-intl';
import { returnCosts } from '@/features/settings/api/schemas';
import type { ShippingFormInput } from '@/features/settings/schemas/shippingForm';
import { SelectField, SwitchField, TextField } from '../common/fields';
import { FieldGrid, Rows, SettingsCard } from '../common/SettingsCard';

const Text = TextField<ShippingFormInput>;
const Select = SelectField<ShippingFormInput>;
const Toggle = SwitchField<ShippingFormInput>;

/** The rules shown on the shop's "Livraison & retours" page and in the terms. */
export function ReturnsCard() {
  const t = useTranslations('settings.shipping.returns');

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <FieldGrid>
        <Text
          name="returnWindowDays"
          label={t('window')}
          inputMode="numeric"
          unit={{ text: t('daysAfterDelivery'), position: 'end' }}
        />
        <Select
          name="returnCost"
          label={t('cost')}
          options={returnCosts.map((cost) => ({ value: cost, label: t(`costOption.${cost}`) }))}
        />
      </FieldGrid>
      <Text name="excludedItems" label={t('excluded')} />
      <Rows>
        <Toggle
          name="freeSizeExchange"
          label={t('sizeExchange')}
          description={t('sizeExchangeHint')}
        />
        <Toggle
          name="extendedReturnForBirthLists"
          label={t('birthLists')}
          description={t('birthListsHint')}
        />
      </Rows>
    </SettingsCard>
  );
}
