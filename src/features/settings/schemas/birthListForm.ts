import { z } from 'zod';
import { chfAmount, percentage, wholeNumber } from '@/shared/lib/validation';
import {
  listVisibilities,
  parentUpdates,
  unmetGoalRules,
  type BirthListSettings,
} from '../api/schemas';
import { amountText, numberText } from './formValues';

/** "Liste & promotions": birth list rules, free contributions, end-of-list thank-you, code rules. */
export const birthListFormSchema = z.object({
  enabled: z.boolean(),
  defaultVisibility: z.enum(listVisibilities),
  reservationHours: wholeNumber(),
  closeAfterMonths: wholeNumber(),
  parentUpdates: z.enum(parentUpdates),
  groupedDelivery: z.boolean(),
  minContribution: chfAmount(),
  unmetGoal: z.enum(unmetGoalRules),
  showContributorNames: z.boolean(),
  completionDiscountPercent: percentage(),
  completionValidMonths: wholeNumber(),
  oneCodePerOrder: z.boolean(),
  excludeGiftCardsAndDiscounted: z.boolean(),
});

export type BirthListFormInput = z.input<typeof birthListFormSchema>;
export type BirthListFormValues = z.output<typeof birthListFormSchema>;

export const toBirthListForm = (settings: BirthListSettings): BirthListFormInput => ({
  enabled: settings.enabled,
  defaultVisibility: settings.defaultVisibility,
  reservationHours: String(settings.reservationHours),
  closeAfterMonths: String(settings.closeAfterMonths),
  parentUpdates: settings.parentUpdates,
  groupedDelivery: settings.groupedDelivery,
  minContribution: amountText(settings.minContribution),
  unmetGoal: settings.unmetGoal,
  showContributorNames: settings.showContributorNames,
  completionDiscountPercent: numberText(settings.completionDiscountPercent),
  completionValidMonths: String(settings.completionValidMonths),
  oneCodePerOrder: settings.oneCodePerOrder,
  excludeGiftCardsAndDiscounted: settings.excludeGiftCardsAndDiscounted,
});
