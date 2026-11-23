import { zodResolver } from '@hookform/resolvers/zod';
import type { ComponentProps } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  ErrorNotice,
  Field,
  Input,
  Textarea,
  useToast,
} from '@/shared/ui';
import { useCreateSupplier } from '../api/suppliers';
import {
  supplierForm,
  supplierTextLimits,
  type SupplierInput,
  type SupplierValues,
} from '../schemas/supplierForm';

export function NewSupplierDialog({ onClose }: { onClose: () => void }) {
  const t = useTranslations('suppliers');
  const common = useTranslations('common');
  const toast = useToast();
  const create = useCreateSupplier();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SupplierInput, unknown, SupplierValues>({
    resolver: zodResolver(supplierForm),
    defaultValues: {
      name: '',
      contactName: '',
      email: '',
      phoneNumber: '',
      website: '',
      vatNumber: '',
      street: '',
      postalCode: '',
      city: '',
      countryCode: 'CH',
      currency: 'CHF',
      paymentTermsDays: '',
      defaultLeadTimeDays: '',
      notes: '',
    },
  });
  const submit = handleSubmit((values) => {
    create.mutate(values, {
      onSuccess: () => {
        toast(t('created'));
        onClose();
      },
    });
  });

  function inputField(
    name: Exclude<keyof SupplierInput, 'notes'>,
    props: ComponentProps<'input'> = {},
  ) {
    const maxLength =
      name === 'paymentTermsDays' || name === 'defaultLeadTimeDays'
        ? undefined
        : supplierTextLimits[name];
    return (
      <Field label={t(name === 'email' ? 'emailOptional' : name)} error={errors[name]?.message}>
        {(control) => <Input {...control} {...register(name)} maxLength={maxLength} {...props} />}
      </Field>
    );
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !create.isPending) onClose();
      }}
    >
      <DialogContent title={t('add')} description={t('requiredFields')} className="max-w-2xl">
        <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {inputField('name', { autoComplete: 'organization', required: true })}
            {inputField('contactName', { autoComplete: 'name' })}
            {inputField('email', { type: 'email', autoComplete: 'email' })}
            {inputField('phoneNumber', { type: 'tel', autoComplete: 'tel' })}
            {inputField('website', { type: 'url', autoComplete: 'url' })}
            {inputField('vatNumber')}
            {inputField('street', { autoComplete: 'address-line1' })}
            {inputField('postalCode', { autoComplete: 'postal-code' })}
            {inputField('city', { autoComplete: 'address-level2' })}
            {inputField('countryCode', { autoComplete: 'country', required: true })}
            {inputField('currency', { required: true })}
            {inputField('paymentTermsDays', { inputMode: 'numeric', required: true })}
            {inputField('defaultLeadTimeDays', { inputMode: 'numeric' })}
          </div>
          <Field label={t('notes')} error={errors.notes?.message}>
            {(control) => (
              <Textarea {...control} {...register('notes')} maxLength={supplierTextLimits.notes} />
            )}
          </Field>
          {create.isError && <ErrorNotice error={create.error} />}
          <div className="flex justify-end gap-3">
            <DialogClose asChild>
              <Button variant="ghost" disabled={create.isPending}>
                {common('cancel')}
              </Button>
            </DialogClose>
            <Button type="submit" loading={create.isPending} disabled={create.isPending}>
              {t('create')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
