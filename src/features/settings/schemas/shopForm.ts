import { z } from 'zod';
import {
  ideNumber,
  optionalEmail,
  optionalText,
  postalCode,
  requiredText,
} from '@/shared/lib/validation';
import { shopLanguages, shopStatuses, type ShopSettings } from '../api/schemas';

/** "Boutique": state of the shop, identity, company, customer service, languages and formats. */
export const shopFormSchema = z.object({
  status: z.enum(shopStatuses),
  name: requiredText().max(60, { error: 'tooLong' }),
  domain: requiredText(),
  company: z.object({
    legalName: requiredText(),
    ideNumber: ideNumber(),
    street: optionalText(),
    postalCode: postalCode(),
    city: optionalText(),
    shippingAddress: optionalText(),
  }),
  support: z.object({
    email: optionalEmail(),
    phone: optionalText(),
    whatsapp: optionalText(),
    hours: optionalText(),
  }),
  languages: z.array(z.enum(shopLanguages)).min(1),
  currency: z.string(),
  timeZone: z.string(),
  numberFormat: z.string(),
  roundToFiveCents: z.boolean(),
  detectBrowserLanguage: z.boolean(),
});

export type ShopFormInput = z.input<typeof shopFormSchema>;
export type ShopFormValues = z.output<typeof shopFormSchema>;

export const toShopForm = (settings: ShopSettings): ShopFormInput => ({
  status: settings.status,
  name: settings.name,
  domain: settings.domain,
  company: settings.company,
  support: settings.support,
  languages: settings.languages,
  currency: settings.currency,
  timeZone: settings.timeZone,
  numberFormat: settings.numberFormat,
  roundToFiveCents: settings.roundToFiveCents,
  detectBrowserLanguage: settings.detectBrowserLanguage,
});
