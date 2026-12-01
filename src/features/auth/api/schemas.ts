import { z } from 'zod';

/**
 * Who signed in (`/api/auth/signup_and_login` answers more; only these are kept). The token
 * itself is in the cookie. Enums travel as text ("Admin").
 */
export const sessionResponseSchema = z.object({
  userId: z.string(),
  role: z.enum(['Customer', 'Staff', 'Admin']),
});

/** What `login_admin` puts in `accessToken` for an account that has no password yet. */
const NO_TOKEN = 'no-token';

/**
 * `/api/auth/login_admin` (`LoginResponseDto`). `mustSetPassword`: an account created in
 * Utilisateurs that has no password yet; the person chooses one first. The token itself is
 * dropped here: the cookie carries it, nothing in the panel keeps it.
 */
export const loginResponseSchema = sessionResponseSchema
  .extend({ accessToken: z.string().optional() })
  .transform(({ accessToken, ...session }) => ({
    ...session,
    mustSetPassword: accessToken === NO_TOKEN,
  }));

/**
 * The fields of UserResponseDto the back office uses (the greeting, the user menu, the session).
 * `supplierId`: set for a supplier's account (`UserResponseDto.SupplierId`). Missing → null, so
 * an API without it treats every Staff account as shop staff.
 */
export const meSchema = z.object({
  id: z.string(),
  email: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  role: z.enum(['Customer', 'Staff', 'Admin']),
  supplierId: z
    .string()
    .nullish()
    .transform((value) => value ?? null),
});

export type Me = z.output<typeof meSchema>;
