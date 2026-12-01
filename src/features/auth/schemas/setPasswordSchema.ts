import { z } from 'zod';
import { newPassword } from '@/shared/lib/validation';

/** The first password of an account, typed twice. */
export const setPasswordSchema = z
  .object({
    password: newPassword(),
    confirmation: z.string(),
  })
  .refine((values) => values.password === values.confirmation, {
    path: ['confirmation'],
    error: 'passwordMatch',
  });

export type SetPasswordValues = z.output<typeof setPasswordSchema>;
