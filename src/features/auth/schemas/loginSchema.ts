import { z } from 'zod';
import { email, requiredText } from '@/shared/lib/validation';

export const loginSchema = z.object({
  email: email(),
  password: requiredText(),
});

export type LoginValues = z.output<typeof loginSchema>;
