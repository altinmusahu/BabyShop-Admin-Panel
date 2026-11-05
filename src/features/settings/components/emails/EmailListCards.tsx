import { useFieldArray } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import type { EmailSettings } from '@/features/settings/api/schemas';
import type { EmailsFormInput } from '@/features/settings/schemas/emailsForm';
import { SwitchField } from '../common/fields';
import { SettingsCard } from '../common/SettingsCard';
import { rowField } from '@/features/settings/lib/rowField';

const Toggle = SwitchField<EmailsFormInput>;

type EmailRowProps = {
  name: `orderEmails.${number}.enabled` | `reminderEmails.${number}.enabled`;
  title: string;
  description: string;
  /** When it is sent: "Tout de suite", "4 h après l’abandon". */
  trigger: string;
};

/** One e-mail: what it is, when it goes, on or off. */
function EmailRow({ name, title, description, trigger }: EmailRowProps) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
      <div className="flex min-w-0 flex-1 basis-60 flex-col">
        <span className="font-bold">{title}</span>
        {description && <span className="text-small text-encre/75">{description}</span>}
      </div>
      <span className="basis-48 text-small font-bold">{trigger}</span>
      <Toggle name={name} label={title} hideLabel />
    </li>
  );
}

/** Sent with every order: confirmation, shipping, delivery, refunds, password, gifts. */
export function OrderEmailsCard() {
  const t = useTranslations('settings.emails.order');
  const { fields } = useFieldArray<EmailsFormInput, 'orderEmails'>({ name: 'orderEmails' });

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <ul className="flex flex-col divide-y-2 divide-line">
        {fields.map((email, index) => (
          <EmailRow
            key={email.id}
            name={rowField('orderEmails', index, 'enabled')}
            title={t(`${email.kind}.name`)}
            description={t(`${email.kind}.description`)}
            trigger={t(`${email.kind}.trigger`)}
          />
        ))}
      </ul>
    </SettingsCard>
  );
}

/** Reminders and tips, only to customers who agreed to them. */
export function ReminderEmailsCard({ settings }: { settings: EmailSettings }) {
  const t = useTranslations('settings.emails.reminder');
  const { fields } = useFieldArray<EmailsFormInput, 'reminderEmails'>({
    name: 'reminderEmails',
  });
  const delay = (kind: string) =>
    settings.reminderEmails.find((email) => email.kind === kind)?.delay ?? 0;

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <ul className="flex flex-col divide-y-2 divide-line">
        {fields.map((email, index) => (
          <EmailRow
            key={email.id}
            name={rowField('reminderEmails', index, 'enabled')}
            title={t(`${email.kind}.name`)}
            description={t(`${email.kind}.description`)}
            trigger={t(`${email.kind}.trigger`, { delay: delay(email.kind) })}
          />
        ))}
      </ul>
    </SettingsCard>
  );
}
