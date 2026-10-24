import { z } from 'zod';

/** The image types the API's FileService accepts (it also checks the file's real content). */
export const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'] as const;
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif';

const MEGABYTE = 1024 * 1024;

/** Brand logos: 2 MB. Product images: 5 MB (the API's limits per folder). */
export const LOGO_MAX_MB = 2;
export const PRODUCT_IMAGE_MAX_MB = 5;

const hasExtension = (file: File) =>
  IMAGE_EXTENSIONS.some((extension) => file.name.toLowerCase().endsWith(extension));

/** An image picked in a form, checked before upload; `null` when none. */
export function imageFile(maxMb: number) {
  return z
    .custom<File | null>((value) => value === null || value instanceof File)
    .refine((file) => !file || hasExtension(file), { error: 'fileType' })
    .refine((file) => !file || file.size <= maxMb * MEGABYTE, { error: 'fileSize' });
}
