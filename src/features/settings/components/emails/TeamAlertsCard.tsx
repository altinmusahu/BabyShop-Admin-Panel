import { useController, useFieldArray } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { ToggleChip } from '@/shared/ui';
import type { EmailSettings } from '@/features/settings/api/schemas';
import type { EmailsFormInput } from '@/features/settings/schemas/emailsForm';
import { SwitchField } from '../common/fields';
import { SettingsCard } from '../common/SettingsCard';
import { rowField } from '@/features/settings/lib/rowField';

const Toggle = SwitchField<EmailsFormInput>;

/** Who on the team is told about what, by e-mail and/or push. */
export function TeamAlertsCard({ settings }: { settings: EmailSettings }) {
  const t = useTranslations('settings.emails.alerts');
  const tRoles = useTranslations('settings.roles');
  const { fields } = useFieldArray<EmailsFormInput, 'teamAlerts'>({ name: 'teamAlerts' });
  const values = { threshold: settings.lowStockThreshold, hour: settings.dailySummaryHour };

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <ul className="flex flex-col divide-y-2 divide-line">
        {fields.map((alert, index) => {
          const title = t(`${alert.kind}.name`);
          const recipient = settings.teamAlerts.find((item) => item.kind === alert.kind)?.recipient;
          return (
            <li key={alert.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
              <div className="flex min-w-0 flex-1 basis-60 flex-col">
                <span className="font-bold">{title}</span>
                <span className="text-small text-encre/75">
                  {t(`${alert.kind}.description`, values)}
                </span>
              </div>
              <div role="group" aria-label={t('channels', { alert: title })} className="flex gap-2">
                <Channel index={index} channel="email" label={t('email')} />
                <Channel index={index} channel="push" label={t('push')} />
              </div>
              <span className="basis-32 text-small font-bold">
                {recipient && tRoles(recipient)}
                {alert.kind === 'DailySummary' && ` · ${t('atHour', values)}`}
              </span>
              <Toggle name={rowField('teamAlerts', index, 'enabled')} label={title} hideLabel />
            </li>
          );
        })}
      </ul>
    </SettingsCard>
  );
}

type ChannelProps = { index: number; channel: 'email' | 'push'; label: string };

function Channel({ index, channel, label }: ChannelProps) {
  const { field } = useController<EmailsFormInput, `teamAlerts.${number}.${'email' | 'push'}`>({
    name: rowField('teamAlerts', index, channel),
  });

  return (
    <ToggleChip
      pressed={field.value}
      className="min-h-9 px-3 text-small"
      onClick={() => {
        field.onChange(!field.value);
      }}
    >
      {label}
    </ToggleChip>
  );
}
