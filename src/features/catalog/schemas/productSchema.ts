import { z } from 'zod';
import {
  chfAmount,
  optionalChfAmount,
  optionalText,
  requiredText,
  slug,
} from '@/shared/lib/validation';

/** A translation that may still be missing: all fields empty means "à traduire". */
const optionalTranslation = z.object({
  name: optionalText(),
  description: optionalText(),
  metaTitle: optionalText(),
});

/** The editor of one product. French is the shop's reference language, so its name is required. */
export const productSchema = z.object({
  status: z.enum(['Active', 'Draft', 'Archived']),
  categoryId: requiredText(),
  translations: z.object({
    fr: optionalTranslation.extend({ name: requiredText() }),
    de: optionalTranslation,
    en: optionalTranslation,
    it: optionalTranslation,
  }),
  price: chfAmount(),
  compareAtPrice: optionalChfAmount(),
  ageRangeIds: z.array(z.string()),
  tags: z.array(z.string()),
  slug: slug(),
  primaryImageId: z.string().nullable(),
});

export type ProductFormInput = z.input<typeof productSchema>;
export type ProductFormValues = z.output<typeof productSchema>;
