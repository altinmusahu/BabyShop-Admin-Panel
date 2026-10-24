import { z } from 'zod';
import { handle, optionalUrl, requiredText } from '@/shared/lib/validation';

/** A new brand. Limits are the database's (200 characters). */
export const brandSchema = z.object({
  name: requiredText().max(200, { error: 'tooLong' }),
  slug: handle().max(200, { error: 'tooLong' }),
  logoUrl: optionalUrl(),
});

export type BrandFormInput = z.input<typeof brandSchema>;
export type BrandValues = z.output<typeof brandSchema>;

export const emptyBrand: BrandFormInput = { name: '', slug: '', logoUrl: '' };

/** `Pure Baby & Co.` → `pure-baby-co`: the slug suggested while the name is typed. */
export function slugFromName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
