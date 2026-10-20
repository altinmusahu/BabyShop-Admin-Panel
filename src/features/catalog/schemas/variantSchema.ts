import { z } from 'zod';
import { chfAmount, requiredText, sku } from '@/shared/lib/validation';

/** "+ Ajouter une taille". */
export const variantSchema = z.object({
  size: requiredText(),
  color: requiredText(),
  sku: sku(),
  price: chfAmount(),
});

export type VariantFormInput = z.input<typeof variantSchema>;
export type VariantFormValues = z.output<typeof variantSchema>;
