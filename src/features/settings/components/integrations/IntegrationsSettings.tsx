import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { Switch } from '@/shared/ui';
import type { IntegrationsSettings as Settings } from '@/features/settings/api/schemas';
import {
  integrationsFormSchema,
  toIntegrationsForm,
  type IntegrationsFormInput,
  type IntegrationsFormValues,
} from '@/features/settings/schemas/integrationsForm';
import { SwitchField } from '../common/fields';
import { Rows, SettingsCard } from '../common/SettingsCard';
import { SettingsForm } from '../common/SettingsForm';
import { SettingsLoader } from '../common/SettingsLoader';
import { AppsCard } from './AppsCard';
import { PersonalDataCard } from './PersonalDataCard';

const Toggle = SwitchField<IntegrationsFormInput>;

/** Paramètres › Intégrations & données (GET/PUT /api/admin/settings/integrations). */
export function IntegrationsSettings() {
  return (
    <SettingsLoader section="integrations">
      {(settings) => <IntegrationsForm settings={settings} />}
    </SettingsLoader>
  );
}

function IntegrationsForm({ settings }: { settings: Settings }) {
  const t = useTranslations('settings.integrations.cookies');
  const form = useForm<IntegrationsFormInput, unknown, IntegrationsFormValues>({
    resolver: zodResolver(integrationsFormSchema),
    defaultValues: toIntegrationsForm(settings),
  });

  return (
    <SettingsForm section="integrations" form={form}>
      <AppsCard apps={settings.apps} />
      <SettingsCard title={t('title')} description={t('description')}>
        <Rows>
          {/* Needed cookies cannot be turned off: shown on, for information. */}
          <Switch
            label={t('necessary')}
            description={t('necessaryHint')}
            checked
            disabled
            onCheckedChange={() => undefined}
          />
          <Toggle name="marketingCookies" label={t('marketing')} description={t('marketingHint')} />
          <Toggle name="rejectAllAsVisible" label={t('rejectAll')} />
        </Rows>
      </SettingsCard>
      <PersonalDataCard settings={settings} />
    </SettingsForm>
  );
}
