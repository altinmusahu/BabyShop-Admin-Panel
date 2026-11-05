import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import type { EmailSettings as Settings } from '@/features/settings/api/schemas';
import {
  emailsFormSchema,
  toEmailsForm,
  type EmailsFormInput,
  type EmailsFormValues,
} from '@/features/settings/schemas/emailsForm';
import { TextField } from '../common/fields';
import { SettingsCard } from '../common/SettingsCard';
import { SettingsForm } from '../common/SettingsForm';
import { SettingsLoader } from '../common/SettingsLoader';
import { OrderEmailsCard, ReminderEmailsCard } from './EmailListCards';
import { TeamAlertsCard } from './TeamAlertsCard';

const Text = TextField<EmailsFormInput>;

/** Paramètres › E-mails & alertes (GET/PUT /api/admin/settings/emails). */
export function EmailSettings() {
  return (
    <SettingsLoader section="emails">
      {(settings) => <EmailsForm settings={settings} />}
    </SettingsLoader>
  );
}

function EmailsForm({ settings }: { settings: Settings }) {
  const t = useTranslations('settings.emails.sender');
  const form = useForm<EmailsFormInput, unknown, EmailsFormValues>({
    resolver: zodResolver(emailsFormSchema),
    defaultValues: toEmailsForm(settings),
  });

  return (
    <SettingsForm section="emails" form={form}>
      <SettingsCard title={t('title')} description={t('description')}>
        <div className="grid gap-5 sm:grid-cols-3">
          <Text name="senderName" label={t('name')} />
          <Text
            name="fromAddress"
            label={t('from')}
            placeholder={t('fromPlaceholder')}
            type="email"
          />
          <Text
            name="replyTo"
            label={t('replyTo')}
            placeholder={t('replyToPlaceholder')}
            type="email"
          />
        </div>
        {settings.domainVerified ? (
          <p className="flex items-center gap-1.5 text-small font-bold text-sapin">
            <span aria-hidden="true" className="size-2 rounded-full bg-sapin" />
            {t('verified')}
          </p>
        ) : (
          <p className="text-small font-bold text-ambre">{t('notVerified')}</p>
        )}
      </SettingsCard>
      <OrderEmailsCard />
      <ReminderEmailsCard settings={settings} />
      <TeamAlertsCard settings={settings} />
    </SettingsForm>
  );
}
