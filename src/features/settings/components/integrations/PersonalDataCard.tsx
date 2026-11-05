import { useTranslations } from 'use-intl';
import { inactiveAccountRules, type IntegrationsSettings } from '@/features/settings/api/schemas';
import type { IntegrationsFormInput } from '@/features/settings/schemas/integrationsForm';
import { SelectField, SwitchField, TextField } from '../common/fields';
import { FieldGrid, SettingsCard } from '../common/SettingsCard';

const Text = TextField<IntegrationsFormInput>;
const Select = SelectField<IntegrationsFormInput>;
const Toggle = SwitchField<IntegrationsFormInput>;

/** Customers' rights under the Swiss data protection act (nLPD). */
export function PersonalDataCard({ settings }: { settings: IntegrationsSettings }) {
  const t = useTranslations('settings.integrations.data');

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <FieldGrid>
        <Select
          name="inactiveAccounts"
          label={t('inactive')}
          options={inactiveAccountRules.map((rule) => ({
            value: rule,
            label: t(`inactiveOption.${rule}`),
          }))}
        />
        <Text name="dataHosting" label={t('hosting')} placeholder={t('hostingPlaceholder')} />
      </FieldGrid>
      <div className="flex flex-col gap-0.5 rounded-field bg-tint-ciel px-4 py-3">
        <span className="font-bold">{t('requests')}</span>
        <span className="text-small">
          {t('requestsCount', { count: settings.pendingDataRequests })}
        </span>
      </div>
      <Toggle name="selfServiceExport" label={t('export')} description={t('exportHint')} />
      <p className="border-t-2 border-line pt-4 text-small">
        <a href={settings.privacyPolicyUrl} target="_blank" rel="noreferrer" className="link">
          {t('privacyPolicy')}
        </a>{' '}
        · {t('processors', { list: settings.processors.join(', ') })}
      </p>
    </SettingsCard>
  );
}
