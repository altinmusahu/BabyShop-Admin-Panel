import { z } from 'zod';
import { optionalText } from '@/shared/lib/validation';
import { inactiveAccountRules, type IntegrationsSettings } from '../api/schemas';

/** "Intégrations & données": the cookie banner and personal data (nLPD). */
export const integrationsFormSchema = z.object({
  marketingCookies: z.boolean(),
  rejectAllAsVisible: z.boolean(),
  inactiveAccounts: z.enum(inactiveAccountRules),
  dataHosting: optionalText(),
  selfServiceExport: z.boolean(),
});

export type IntegrationsFormInput = z.input<typeof integrationsFormSchema>;
export type IntegrationsFormValues = z.output<typeof integrationsFormSchema>;

export const toIntegrationsForm = (settings: IntegrationsSettings): IntegrationsFormInput => ({
  marketingCookies: settings.marketingCookies,
  rejectAllAsVisible: settings.rejectAllAsVisible,
  inactiveAccounts: settings.inactiveAccounts,
  dataHosting: settings.dataHosting,
  selfServiceExport: settings.selfServiceExport,
});
