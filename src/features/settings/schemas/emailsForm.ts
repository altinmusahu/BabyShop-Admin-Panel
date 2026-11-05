import { z } from 'zod';
import { optionalEmail, requiredText } from '@/shared/lib/validation';
import {
  orderEmailKinds,
  reminderEmailKinds,
  teamAlertKinds,
  type EmailSettings,
} from '../api/schemas';

/** "E-mails & alertes": the sender, which e-mails go out, who on the team is told what. */
export const emailsFormSchema = z.object({
  senderName: requiredText().max(60, { error: 'tooLong' }),
  fromAddress: optionalEmail(),
  replyTo: optionalEmail(),
  orderEmails: z.array(z.object({ kind: z.enum(orderEmailKinds), enabled: z.boolean() })),
  reminderEmails: z.array(z.object({ kind: z.enum(reminderEmailKinds), enabled: z.boolean() })),
  teamAlerts: z.array(
    z.object({
      kind: z.enum(teamAlertKinds),
      enabled: z.boolean(),
      email: z.boolean(),
      push: z.boolean(),
    }),
  ),
});

export type EmailsFormInput = z.input<typeof emailsFormSchema>;
export type EmailsFormValues = z.output<typeof emailsFormSchema>;

export const toEmailsForm = (settings: EmailSettings): EmailsFormInput => ({
  senderName: settings.senderName,
  fromAddress: settings.fromAddress,
  replyTo: settings.replyTo,
  orderEmails: settings.orderEmails,
  reminderEmails: settings.reminderEmails.map(({ kind, enabled }) => ({ kind, enabled })),
  teamAlerts: settings.teamAlerts.map(({ kind, enabled, email, push }) => ({
    kind,
    enabled,
    email,
    push,
  })),
});
