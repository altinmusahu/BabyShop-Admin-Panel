import { useTranslations } from 'use-intl';
import { listVisibilities, parentUpdates } from '@/features/settings/api/schemas';
import type { BirthListFormInput } from '@/features/settings/schemas/birthListForm';
import { SelectField, SwitchField, TextField } from '../common/fields';
import { FieldGrid, SettingsCard } from '../common/SettingsCard';

const Text = TextField<BirthListFormInput>;
const Select = SelectField<BirthListFormInput>;
const Toggle = SwitchField<BirthListFormInput>;

/** The rules every birth list shares. */
export function BirthListCard() {
  const t = useTranslations('settings.birthLists.list');

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <div className="border-b-2 border-line pb-2">
        <Toggle name="enabled" label={t('enabled')} description={t('enabledHint')} />
      </div>
      <FieldGrid>
        <Select
          name="defaultVisibility"
          label={t('visibility')}
          options={listVisibilities.map((value) => ({
            value,
            label: t(`visibilityOption.${value}`),
          }))}
        />
        <Text
          name="reservationHours"
          label={t('reservation')}
          hint={t('reservationHint')}
          inputMode="numeric"
          unit={{ text: t('hours'), position: 'end' }}
        />
        <Text
          name="closeAfterMonths"
          label={t('closing')}
          inputMode="numeric"
          unit={{ text: t('monthsAfterDue'), position: 'end' }}
        />
        <Select
          name="parentUpdates"
          label={t('updates')}
          options={parentUpdates.map((value) => ({ value, label: t(`updatesOption.${value}`) }))}
        />
      </FieldGrid>
      <Toggle name="groupedDelivery" label={t('grouped')} description={t('groupedHint')} />
    </SettingsCard>
  );
}
