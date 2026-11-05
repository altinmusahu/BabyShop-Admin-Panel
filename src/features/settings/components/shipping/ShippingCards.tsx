import { useTranslations } from 'use-intl';
import { shippingDays } from '@/features/settings/api/schemas';
import type { ShippingFormInput } from '@/features/settings/schemas/shippingForm';
import { SelectField, SwitchField, TextField } from '../common/fields';
import { FieldGrid, SettingsCard } from '../common/SettingsCard';

const Text = TextField<ShippingFormInput>;
const Select = SelectField<ShippingFormInput>;
const Toggle = SwitchField<ShippingFormInput>;

/** Cut-off time and shipping days: the delivery date shown on product pages. */
export function PreparationCard() {
  const t = useTranslations('settings.shipping.preparation');

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <div className="grid gap-5 sm:grid-cols-3">
        <Text name="cutoffTime" label={t('cutoff')} type="time" />
        <Select
          name="shippingDays"
          label={t('days')}
          options={shippingDays.map((days) => ({ value: days, label: t(`daysOption.${days}`) }))}
        />
        <Text
          name="nextClosure"
          label={t('closure')}
          hint={t('closureHint')}
          placeholder={t('closurePlaceholder')}
        />
      </div>
      <Toggle
        name="showDeliveredTomorrow"
        label={t('deliveredTomorrow')}
        description={t('deliveredTomorrowHint')}
      />
    </SettingsCard>
  );
}

/** Gift wrap price, message length, prices hidden on the delivery note. */
export function GiftWrapCard() {
  const t = useTranslations('settings.shipping.giftWrap');

  return (
    <SettingsCard title={t('title')}>
      <FieldGrid>
        <Text
          name="giftWrapPrice"
          label={t('price')}
          inputMode="decimal"
          unit={{ text: 'CHF', position: 'start' }}
        />
        <Text
          name="giftMessageMaxLength"
          label={t('maxLength')}
          inputMode="numeric"
          unit={{ text: t('characters'), position: 'end' }}
        />
      </FieldGrid>
      <Toggle
        name="hidePricesOnGiftSlip"
        label={t('hidePrices')}
        description={t('hidePricesHint')}
      />
    </SettingsCard>
  );
}
