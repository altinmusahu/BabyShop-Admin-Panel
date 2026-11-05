import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import {
  accountingProviders,
  vatMethods,
  type VatSettings as Settings,
} from '@/features/settings/api/schemas';
import {
  toVatForm,
  vatFormSchema,
  type VatFormInput,
  type VatFormValues,
} from '@/features/settings/schemas/vatForm';
import { RadioField, SelectField, SwitchField, TextField } from '../common/fields';
import { FieldGrid, SettingsCard } from '../common/SettingsCard';
import { SettingsForm } from '../common/SettingsForm';
import { SettingsLoader } from '../common/SettingsLoader';
import { InvoicesCard } from './InvoicesCard';
import { RatesCard } from './RatesCard';

const Text = TextField<VatFormInput>;
const Select = SelectField<VatFormInput>;
const Toggle = SwitchField<VatFormInput>;
const Radio = RadioField<VatFormInput>;

/** Paramètres › TVA & factures (GET/PUT /api/admin/settings/vat). */
export function VatSettings() {
  return (
    <SettingsLoader section="vat">{(settings) => <VatForm settings={settings} />}</SettingsLoader>
  );
}

function VatForm({ settings }: { settings: Settings }) {
  const t = useTranslations('settings.vat');
  const form = useForm<VatFormInput, unknown, VatFormValues>({
    resolver: zodResolver(vatFormSchema),
    defaultValues: toVatForm(settings),
  });

  return (
    <SettingsForm section="vat" form={form}>
      <SettingsCard title={t('registration.title')} description={t('registration.description')}>
        <Toggle
          name="registered"
          label={t('registration.registered')}
          description={t('registration.registeredHint')}
        />
        <FieldGrid>
          <Text
            name="vatNumber"
            label={t('registration.number')}
            placeholder={t('registration.numberPlaceholder')}
            spellCheck={false}
          />
          <Select
            name="method"
            label={t('registration.method')}
            hint={t('registration.methodHint')}
            options={vatMethods.map((method) => ({
              value: method,
              label: t(`registration.methodOption.${method}`),
            }))}
          />
        </FieldGrid>
      </SettingsCard>
      <RatesCard settings={settings} />
      <InvoicesCard settings={settings} />
      <SettingsCard title={t('accounting.title')} description={t('accounting.description')}>
        <Radio
          name="accounting"
          label={t('accounting.title')}
          options={accountingProviders.map((provider) => ({
            value: provider,
            label: t(`accounting.provider.${provider}.label`),
            description: t(`accounting.provider.${provider}.description`),
          }))}
        />
        <FieldGrid>
          <Text
            name="accountantEmail"
            label={t('accounting.email')}
            placeholder={t('accounting.emailPlaceholder')}
            type="email"
          />
          <Text
            name="retentionYears"
            label={t('accounting.retention')}
            hint={t('accounting.retentionHint')}
            inputMode="numeric"
            unit={{ text: t('accounting.years'), position: 'end' }}
          />
        </FieldGrid>
      </SettingsCard>
    </SettingsForm>
  );
}
