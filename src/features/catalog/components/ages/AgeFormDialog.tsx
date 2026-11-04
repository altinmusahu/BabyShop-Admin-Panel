import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, Dialog, DialogClose, DialogContent, Field, Input, useToast } from '@/shared/ui';
import { useCreateAgeRange, useUpdateAgeRange } from '@/features/catalog/api/mutations';
import type { AgeRange } from '@/features/catalog/api/schemas';
import {
  ageRangeFormFor,
  ageRangeSchema,
  emptyAgeRange,
  type AgeRangeFormInput,
  type AgeRangeValues,
} from '@/features/catalog/schemas/ageRangeSchema';

type AgeFormDialogProps = {
  /** Edit this range; without it, the dialog creates one. */
  age?: AgeRange;
  /** New range: proposed position in the lists, after the ranges that exist. */
  nextSortOrder?: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Create or edit an age range: code, label, months from and to, size, position. */
export function AgeFormDialog({ age, nextSortOrder = 1, open, onOpenChange }: AgeFormDialogProps) {
  const t = useTranslations('products.ages');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const create = useCreateAgeRange();
  const update = useUpdateAgeRange();
  const saving = age ? update : create;
  const form = useForm<AgeRangeFormInput, unknown, AgeRangeValues>({
    resolver: zodResolver(ageRangeSchema),
    defaultValues: age ? ageRangeFormFor(age) : emptyAgeRange(nextSortOrder),
  });
  const { errors } = form.formState;

  const submit = form.handleSubmit((values) => {
    const done = () => {
      toast(t(age ? 'updated' : 'created', { name: values.label ?? values.code }));
      onOpenChange(false);
    };
    if (age) update.mutate({ id: age.id, ...values }, { onSuccess: done });
    else create.mutate(values, { onSuccess: done });
  });

  const number = { inputMode: 'numeric', autoComplete: 'off' } as const;
  const name = age?.label ?? age?.code ?? '';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={age ? t('editTitle', { name }) : t('newTitle')}
        description={age ? t('editDescription') : t('newDescription')}
      >
        <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t('form.code')} hint={t('form.codeHint')} error={errors.code?.message}>
              {(control) => (
                <Input
                  {...control}
                  {...form.register('code')}
                  autoComplete="off"
                  spellCheck={false}
                />
              )}
            </Field>
            <Field label={t('form.label')} hint={t('form.optional')} error={errors.label?.message}>
              {(control) => <Input {...control} {...form.register('label')} autoComplete="off" />}
            </Field>
            <Field label={t('form.minMonths')} error={errors.minMonths?.message}>
              {(control) => <Input {...control} {...form.register('minMonths')} {...number} />}
            </Field>
            <Field label={t('form.maxMonths')} error={errors.maxMonths?.message}>
              {(control) => <Input {...control} {...form.register('maxMonths')} {...number} />}
            </Field>
            <Field
              label={t('form.sizeLabel')}
              hint={t('form.sizeLabelHint')}
              error={errors.sizeLabel?.message}
            >
              {(control) => (
                <Input {...control} {...form.register('sizeLabel')} autoComplete="off" />
              )}
            </Field>
            <Field
              label={t('form.sortOrder')}
              hint={t('form.sortOrderHint')}
              error={errors.sortOrder?.message}
            >
              {(control) => <Input {...control} {...form.register('sortOrder')} {...number} />}
            </Field>
          </div>
          {saving.isError && (
            <p role="alert" className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge">
              {userMessage(saving.error, tErrors)}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-3">
            <DialogClose asChild>
              <Button variant="ghost">{tCommon('cancel')}</Button>
            </DialogClose>
            <Button type="submit" loading={saving.isPending}>
              {age ? t('save') : t('create')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
