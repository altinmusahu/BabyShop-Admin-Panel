import { useId, type ReactNode } from 'react';
import { FormProvider, useFormState, type FieldValues, type UseFormReturn } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, useToast } from '@/shared/ui';
import { useSaveSettings } from '@/features/settings/api/mutations';
import type { SettingsSection } from '@/features/settings/api/schemas';
import { countDirty } from '@/features/settings/lib/countDirty';
import { pageOfSection } from '@/features/settings/lib/sections';
import { LeaveGuard } from './LeaveGuard';
import { SettingsShell } from './SettingsShell';

type SettingsFormProps<TInput extends FieldValues, TOutput extends Record<string, unknown>> = {
  section: SettingsSection;
  form: UseFormReturn<TInput, unknown, TOutput>;
  children: ReactNode;
};

/**
 * A settings page as one form: the header counts unsaved changes, "Annuler" goes back to the
 * saved values and "Enregistrer" sends the section (PUT). Errors show inline, the first invalid
 * field takes focus, a toast confirms the save.
 */
export function SettingsForm<TInput extends FieldValues, TOutput extends Record<string, unknown>>({
  section,
  form,
  children,
}: SettingsFormProps<TInput, TOutput>) {
  const t = useTranslations('settings');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const save = useSaveSettings(section);
  const formId = useId();
  const { dirtyFields } = useFormState({ control: form.control });
  const changes = countDirty(dirtyFields);

  const submit = form.handleSubmit((values) => {
    save.mutate(values, {
      onSuccess: () => {
        // What was sent becomes the new starting point: no more unsaved changes.
        form.reset(form.getValues());
        toast(t('saved'));
      },
    });
  });

  const actions = (
    <>
      <p role="status" className="text-small font-extrabold text-ambre">
        {changes > 0 && (
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2 rounded-full bg-soleil" />
            {t('unsaved', { count: changes })}
          </span>
        )}
      </p>
      <Button
        variant="ghost"
        disabled={changes === 0}
        onClick={() => {
          form.reset();
          save.reset();
        }}
      >
        {tCommon('cancel')}
      </Button>
      <Button type="submit" form={formId} loading={save.isPending}>
        {t('save')}
      </Button>
    </>
  );

  return (
    <SettingsShell page={pageOfSection[section]} actions={actions}>
      <FormProvider {...form}>
        <form
          id={formId}
          noValidate
          onSubmit={(event) => {
            // A dialog opened from the page (a new promo code) submits its own form, and React
            // bubbles that submit through the portal up to this one.
            if (event.target !== event.currentTarget) return;
            void submit(event);
          }}
          className="flex flex-col gap-6"
        >
          {save.isError && (
            <p role="alert" className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge">
              {userMessage(save.error, tErrors)}
            </p>
          )}
          {children}
        </form>
      </FormProvider>
      <LeaveGuard when={changes > 0} />
    </SettingsShell>
  );
}
