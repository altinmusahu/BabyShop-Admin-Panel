import { z } from 'zod';
import {
  chfAmount,
  decimal,
  optionalChfAmount,
  optionalText,
  requiredText,
  wholeNumber,
} from '@/shared/lib/validation';
import { labelFormats, returnCosts, shippingDays, type ShippingSettings } from '../api/schemas';
import { amountText, numberText } from './formValues';

/** "Livraison & retours": countries, methods and prices, preparation, La Poste, gift wrap, returns. */
export const shippingFormSchema = z.object({
  countries: z.array(z.object({ code: z.string(), enabled: z.boolean() })),
  /** `id` empty for a method added on this page: the API creates it. */
  methods: z.array(
    z.object({
      id: z.string(),
      name: requiredText().max(60, { error: 'tooLong' }),
      delay: requiredText().max(40, { error: 'tooLong' }),
      enabled: z.boolean(),
      price: chfAmount(),
      freeFrom: optionalChfAmount(),
    }),
  ),
  cutoffTime: requiredText(),
  shippingDays: z.enum(shippingDays),
  nextClosure: optionalText(),
  showDeliveredTomorrow: z.boolean(),
  labelFormat: z.enum(labelFormats),
  defaultParcelWeightKg: decimal(),
  sendTrackingNumber: z.boolean(),
  giftWrapPrice: chfAmount(),
  giftMessageMaxLength: wholeNumber(),
  hidePricesOnGiftSlip: z.boolean(),
  returnWindowDays: wholeNumber(),
  returnCost: z.enum(returnCosts),
  excludedItems: optionalText(),
  freeSizeExchange: z.boolean(),
  extendedReturnForBirthLists: z.boolean(),
});

export type ShippingFormInput = z.input<typeof shippingFormSchema>;
export type ShippingFormValues = z.output<typeof shippingFormSchema>;

export const newShippingMethod: ShippingFormInput['methods'][number] = {
  id: '',
  name: '',
  delay: '',
  enabled: true,
  price: '',
  freeFrom: '',
};

export const toShippingForm = (settings: ShippingSettings): ShippingFormInput => ({
  countries: settings.countries,
  methods: settings.methods.map((method) => ({
    ...method,
    price: amountText(method.price),
    freeFrom: amountText(method.freeFrom),
  })),
  cutoffTime: settings.cutoffTime,
  shippingDays: settings.shippingDays,
  nextClosure: settings.nextClosure,
  showDeliveredTomorrow: settings.showDeliveredTomorrow,
  labelFormat: settings.labelFormat,
  defaultParcelWeightKg: numberText(settings.defaultParcelWeightKg),
  sendTrackingNumber: settings.sendTrackingNumber,
  giftWrapPrice: amountText(settings.giftWrapPrice),
  giftMessageMaxLength: String(settings.giftMessageMaxLength),
  hidePricesOnGiftSlip: settings.hidePricesOnGiftSlip,
  returnWindowDays: String(settings.returnWindowDays),
  returnCost: settings.returnCost,
  excludedItems: settings.excludedItems,
  freeSizeExchange: settings.freeSizeExchange,
  extendedReturnForBirthLists: settings.extendedReturnForBirthLists,
});
