import { z } from 'zod';
import { requiredText } from '@/shared/lib/validation';

/** The API's rules for brand logos (FileService, `brand-logos`). */
export const LOGO_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'] as const;
const LOGO_MAX_BYTES = 2 * 1024 * 1024;

/** `Pure Baby & Co.` → `pure-baby-co`: the slug the API needs, made from the name. */
export function slugFromName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const hasExtension = (file: File) =>
  LOGO_EXTENSIONS.some((extension) => file.name.toLowerCase().endsWith(extension));

/** A new brand: a name (limit of the database, 200) and an optional logo image. */
export const brandSchema = z.object({
  name: requiredText()
    .max(200, { error: 'tooLong' })
    .refine((name) => slugFromName(name) !== '', { error: 'nameLetters' }),
  /** The file input's FileList; at most one file. */
  logo: z
    .custom<FileList | null>()
    .transform((files) => files?.item(0) ?? null)
    .refine((file) => !file || hasExtension(file), { error: 'fileType' })
    .refine((file) => !file || file.size <= LOGO_MAX_BYTES, { error: 'fileSize' }),
});

export type BrandFormInput = z.input<typeof brandSchema>;
export type BrandValues = z.output<typeof brandSchema>;

export const emptyBrand: BrandFormInput = { name: '', logo: null };
