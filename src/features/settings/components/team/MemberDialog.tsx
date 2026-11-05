import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, ConfirmDialog, Dialog, DialogContent, Field, Select, useToast } from '@/shared/ui';
import { useChangeMemberRole, useRemoveMember } from '@/features/settings/api/mutations';
import type { TeamMember } from '@/features/settings/api/schemas';
import {
  assignableRoles,
  memberRoleSchema,
  type MemberRoleValues,
} from '@/features/settings/schemas/teamForms';

type MemberDialogProps = { member: TeamMember; onOpenChange: (open: boolean) => void };

/** "Modifier": another role, or removing the person's access (asked again first). */
export function MemberDialog({ member, onOpenChange }: MemberDialogProps) {
  const t = useTranslations('settings.team.member');
  const tRoles = useTranslations('settings.rolesLong');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const changeRole = useChangeMemberRole();
  const remove = useRemoveMember();
  const [confirming, setConfirming] = useState(false);
  const form = useForm<MemberRoleValues>({
    resolver: zodResolver(memberRoleSchema),
    defaultValues: { role: member.role === 'Owner' ? 'Admin' : member.role },
  });
  const failure = changeRole.error ?? remove.error;

  const submit = form.handleSubmit(({ role }) => {
    changeRole.mutate(
      { id: member.id, role },
      {
        onSuccess: () => {
          toast(t('saved', { name: member.name }));
          onOpenChange(false);
        },
      },
    );
  });

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent title={t('title', { name: member.name })} description={member.email}>
        <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
          <Controller
            control={form.control}
            name="role"
            render={({ field }) => (
              <Field label={t('role')}>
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
          {failure && (
            <p role="alert" className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge">
              {userMessage(failure, tErrors)}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="quiet"
              className="text-rouge"
              onClick={() => {
                setConfirming(true);
              }}
            >
              {t('remove')}
            </Button>
            <Button type="submit" loading={changeRole.isPending}>
              {t('save')}
            </Button>
          </div>
        </form>
        <ConfirmDialog
          open={confirming}
          onOpenChange={setConfirming}
          title={t('removeTitle', { name: member.name })}
          body={t('removeBody')}
          confirmLabel={t('remove')}
          loading={remove.isPending}
          onConfirm={() => {
            remove.mutate(member.id, {
              onSuccess: () => {
                toast(t('removed', { name: member.name }));
                setConfirming(false);
                onOpenChange(false);
              },
              onError: () => {
                setConfirming(false);
              },
            });
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
