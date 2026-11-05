import { z } from 'zod';
import { email } from '@/shared/lib/validation';
import { adminSignInMethods, teamRoles, type SectionSettings } from '../api/schemas';

/** Roles a member can be given: there is one owner, and it is not handed out here. */
export const assignableRoles = teamRoles.filter((role) => role !== 'Owner');
const assignableRole = z.enum(['Admin', 'Preparation', 'Support', 'Accounting']);

/** "+ Inviter une personne". */
export const inviteSchema = z.object({ email: email(), role: assignableRole });
export type InviteInput = z.input<typeof inviteSchema>;
export type InviteValues = z.output<typeof inviteSchema>;

/** "Modifier" a member: their role. */
export const memberRoleSchema = z.object({ role: assignableRole });
export type MemberRoleValues = z.output<typeof memberRoleSchema>;

export const inactivityOptions = ['15', '30', '60', '120'] as const;

/** "Sécurité": 2FA, sign-out after inactivity, how admins sign in. */
export const securityFormSchema = z.object({
  requireTwoFactor: z.boolean(),
  autoSignOut: z.boolean(),
  inactivityMinutes: z.enum(inactivityOptions).transform(Number),
  adminSignIn: z.enum(adminSignInMethods),
});
export type SecurityFormInput = z.input<typeof securityFormSchema>;
export type SecurityFormValues = z.output<typeof securityFormSchema>;

const asInactivityOption = (minutes: number) =>
  inactivityOptions.find((option) => option === String(minutes)) ?? '30';

export const toSecurityForm = (settings: SectionSettings<'security'>): SecurityFormInput => ({
  requireTwoFactor: settings.requireTwoFactor,
  autoSignOut: settings.autoSignOut,
  inactivityMinutes: asInactivityOption(settings.inactivityMinutes),
  adminSignIn: settings.adminSignIn,
});
