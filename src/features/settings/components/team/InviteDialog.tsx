import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  Field,
  Input,
  Select,
  useToast,
} from '@/shared/ui';
import { useInviteMember } from '@/features/settings/api/mutations';
import {
  assignableRoles,
  inviteSchema,
  type InviteInput,
  type InviteValues,
} from '@/features/settings/schemas/teamForms';

type InviteDialogProps = { open: boolean; onOpenChange: (open: boolean) => void };

/** "+ Inviter une personne": an e-mail and a role; the person gets an invitation e-mail. */
export function InviteDialog({ open, onOpenChange }: InviteDialogProps) {
  const t = useTranslations('settings.team.invite');
  const tRoles = useTranslations('settings.rolesLong');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const invite = useInviteMember();
  const form = useForm<InviteInput, unknown, InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { email: '', role: 'Preparation' },
  });
  const { errors } = form.formState;

  const submit = form.handleSubmit((values) => {
    invite.mutate(values, {
      onSuccess: () => {
        toast(t('sent', { email: values.email }));
        onOpenChange(false);
      },
    });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('title')} description={t('description')}>
        <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
          <Field label={t('email')} error={errors.email?.message}>
            {(control) => (
              <Input {...control} {...form.register('email')} type="email" autoComplete="off" />
            )}
          </Field>
          <Controller
            control={form.control}
            name="role"
            render={({ field }) => (
              <Field label={t('role')} hint={t('roleHint')}>
                {(control) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    triggerProps={{ ...control, ref: field.ref }}
                    options={assignableRoles.map((role) => ({ value: role, label: tRoles(role) }))}
                  />
                )}
              </Field>
            )}
          />
          {invite.isError && (
            <p role="alert" className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge">
              {userMessage(invite.error, tErrors)}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-3">
            <DialogClose asChild>
              <Button variant="ghost">{tCommon('cancel')}</Button>
            </DialogClose>
            <Button type="submit" loading={invite.isPending}>
              {t('send')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
