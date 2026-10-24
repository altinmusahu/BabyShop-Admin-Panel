import { z } from 'zod';
import { handle, requiredText } from '@/shared/lib/validation';
import type { Brand } from '../api/schemas';
import { imageFile, LOGO_MAX_MB } from '../lib/imageFile';

/** `Pure Baby & Co.` → `pure-baby-co`: lower case, accents dropped, anything else → `-`. */
export function slugFromName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** A brand being created or edited. Text limits are the database's (200). */
export const brandSchema = z.object({
  name: requiredText().max(200, { error: 'tooLong' }),
  slug: handle().max(200, { error: 'tooLong' }),
  isActive: z.boolean(),
  /** A new logo picked in the form; replaces the current one. */
  logo: imageFile(LOGO_MAX_MB),
  /** Edit only: drop the current logo. Picking a new file clears it. */
  removeLogo: z.boolean(),
});

export type BrandFormInput = z.input<typeof brandSchema>;
export type BrandValues = z.output<typeof brandSchema>;

export const emptyBrand: BrandFormInput = {
  name: '',
  slug: '',
  isActive: true,
  logo: null,
  removeLogo: false,
};

export function brandFormFor(brand: Brand): BrandFormInput {
  return { ...emptyBrand, name: brand.name, slug: brand.slug, isActive: brand.isActive };
}
