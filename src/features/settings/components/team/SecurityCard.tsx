import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { FormProvider, useForm, useFormState } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, ErrorNotice, Skeleton, useToast } from '@/shared/ui';
import { useSaveSettings } from '@/features/settings/api/mutations';
import { settingsQueries } from '@/features/settings/api/queries';
import { adminSignInMethods, type SectionSettings } from '@/features/settings/api/schemas';
import { countDirty } from '@/features/settings/lib/countDirty';
import {
  inactivityOptions,
  securityFormSchema,
  toSecurityForm,
  type SecurityFormInput,
  type SecurityFormValues,
} from '@/features/settings/schemas/teamForms';
import { SelectField, SwitchField } from '../common/fields';
import { FieldGrid, Rows, SettingsCard } from '../common/SettingsCard';
import { LeaveGuard } from '../common/LeaveGuard';

const Select = SelectField<SecurityFormInput>;
const Toggle = SwitchField<SecurityFormInput>;

/** Security of the back office: its own form, saved with its own button. */
export function SecurityCard() {
  const t = useTranslations('settings.team.security');
  const security = useQuery(settingsQueries.section('security'));

  return (
    <SettingsCard title={t('title')}>
      {security.isSuccess ? (
        <SecurityForm settings={security.data} />
      ) : security.isError ? (
        <ErrorNotice error={security.error} onRetry={() => void security.refetch()} />
      ) : (
        <Skeleton className="h-48" />
      )}
    </SettingsCard>
  );
}

function SecurityForm({ settings }: { settings: SectionSettings<'security'> }) {
  const t = useTranslations('settings.team.security');
  const tSettings = useTranslations('settings');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const save = useSaveSettings('security');
  const form = useForm<SecurityFormInput, unknown, SecurityFormValues>({
    resolver: zodResolver(securityFormSchema),
    defaultValues: toSecurityForm(settings),
  });
  const { dirtyFields } = useFormState({ control: form.control });
  const changes = countDirty(dirtyFields);

  const submit = form.handleSubmit((values) => {
    save.mutate(values, {
      onSuccess: () => {
        form.reset(form.getValues());
        toast(tSettings('saved'));
      },
    });
  });

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
        <Rows>
          <Toggle name="requireTwoFactor" label={t('twoFactor')} description={t('twoFactorHint')} />
          <Toggle name="autoSignOut" label={t('autoSignOut')} description={t('autoSignOutHint')} />
        </Rows>
        <FieldGrid>
          <Select
            name="inactivityMinutes"
            label={t('inactivity')}
            options={inactivityOptions.map((minutes) => ({
              value: minutes,
              label: t('minutes', { count: Number(minutes) }),
            }))}
          />
          <Select
            name="adminSignIn"
            label={t('signIn')}
            options={adminSignInMethods.map((method) => ({
              value: method,
              label: t(`signInOption.${method}`),
            }))}
          />
        </FieldGrid>
        {save.isError && (
          <p role="alert" className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge">
            {userMessage(save.error, tErrors)}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <p role="status" className="text-small font-extrabold text-ambre">
            {changes > 0 && tSettings('unsaved', { count: changes })}
          </p>
          <Button
            variant="ghost"
            size="sm"
            disabled={changes === 0}
            onClick={() => {
              form.reset();
            }}
          >
            {tCommon('cancel')}
          </Button>
          <Button type="submit" size="sm" loading={save.isPending}>
            {tSettings('save')}
          </Button>
        </div>
      </form>
      <LeaveGuard when={changes > 0} />
    </FormProvider>
  );
}
