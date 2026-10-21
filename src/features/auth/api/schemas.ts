import { z } from 'zod';

/** `/api/auth/login_admin`: the token itself is in the cookie. Enums travel as text ("Admin"). */
export const loginResponseSchema = z.object({
  userId: z.string(),
  role: z.enum(['Customer', 'Staff', 'Admin']),
});

/** The fields of UserResponseDto the back office shows (the greeting, the user menu). */
export const meSchema = z.object({
  id: z.string(),
  email: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  role: z.enum(['Customer', 'Staff', 'Admin']),
});

export type Me = z.output<typeof meSchema>;
