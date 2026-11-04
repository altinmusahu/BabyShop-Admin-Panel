import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, Field, Input, Select, Textarea, useToast } from '@/shared/ui';
import { useUpdateReturnStatus } from '../api/mutations';
import type { ReturnDetail } from '../api/schemas';
import type { NextStatus } from '../lib/returnStatus';
import {
  returnStatusSchema,
  toStatusChange,
  type ReturnStatusFormInput,
  type ReturnStatusValues,
} from '../schemas/returnStatusSchema';

type ReturnStatusFormProps = {
  detail: ReturnDetail;
  next: readonly NextStatus[];
  onDone: () => void;
};

/** "Étape suivante": the new status, the amount granted, a note. Received restocks the items. */
export function ReturnStatusForm({ detail, next, onDone }: ReturnStatusFormProps) {
  const t = useTranslations('returns');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const update = useUpdateReturnStatus(detail.id);
  const form = useForm<ReturnStatusFormInput, unknown, ReturnStatusValues>({
    resolver: zodResolver(returnStatusSchema),
    defaultValues: {
      status: next[0] ?? detail.status,
      approvedAmount: detail.approvedAmount === null ? '' : String(detail.approvedAmount),
      staffNote: '',
    },
  });
  const { errors } = form.formState;

  const submit = form.handleSubmit((values) => {
    update.mutate(toStatusChange(values), {
      onSuccess: () => {
        toast(t('updated', { number: detail.number, status: t(`status.${values.status}`) }));
        onDone();
      },
    });
  });

  return (
    <form
      noValidate
      onSubmit={(event) => void submit(event)}
      className="flex flex-col gap-4 border-t-2 border-line pt-5"
    >
      <h3 className="font-display text-heading font-semibold">{t('nextStep')}</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          control={form.control}
          name="status"
          render={({ field }) => (
            <Field label={t('form.status')}>
              {(control) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  triggerProps={{ ...control, ref: field.ref }}
                  options={next.map((status) => ({ value: status, label: t(`action.${status}`) }))}
                />
              )}
            </Field>
          )}
        />
        <Field
          label={t('form.approvedAmount')}
          hint={t('form.approvedAmountHint')}
          error={errors.approvedAmount?.message}
        >
          {(control) => (
            <Input {...control} {...form.register('approvedAmount')} inputMode="decimal" />
          )}
        </Field>
      </div>
      <Field
        label={t('form.staffNote')}
        hint={t('form.staffNoteHint')}
        error={errors.staffNote?.message}
      >
        {(control) => <Textarea {...control} {...form.register('staffNote')} rows={2} />}
      </Field>
      {update.isError && (
        <p role="alert" className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge">
          {userMessage(update.error, tErrors)}
        </p>
      )}
      <Button type="submit" loading={update.isPending} className="self-end">
        {t('form.submit')}
      </Button>
    </form>
  );
}
