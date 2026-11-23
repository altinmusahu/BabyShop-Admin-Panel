import { zodResolver } from '@hookform/resolvers/zod';
import type { ComponentProps } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { locales } from '@/shared/i18n/config';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  ErrorNotice,
  Field,
  Input,
  Select,
  useToast,
} from '@/shared/ui';
import { useCreateUser } from '../api/mutations';
import {
  initialPassword,
  noSupplier,
  userForm,
  type UserInput,
  type UserValues,
} from '../schemas/userForm';
import { SupplierSelect } from './SupplierSelect';

type TextField = 'firstName' | 'lastName' | 'email' | 'phoneNumber';

export function NewUserDialog({ onClose }: { onClose: () => void }) {
  const t = useTranslations('users');
  const common = useTranslations('common');
  const toast = useToast();
  const create = useCreateUser();
  const form = useForm<UserInput, unknown, UserValues>({
    resolver: zodResolver(userForm),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      preferredLanguage: 'fr',
      supplierId: noSupplier,
    },
  });
  const errors = form.formState.errors;
  const [firstName, lastName] = useWatch({ control: form.control, name: ['firstName', 'lastName'] });
  const password = initialPassword(firstName, lastName);

  const submit = form.handleSubmit((values) => {
    create.mutate(values, {
      onSuccess: () => {
        toast(t('created', { password: initialPassword(values.firstName, values.lastName) }));
        onClose();
      },
    });
  });

  function inputField(name: TextField, props: ComponentProps<'input'> = {}) {
    return (
      <Field label={t(name)} error={errors[name]?.message}>
        {(control) => <Input {...control} {...form.register(name)} {...props} />}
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
      <DialogContent title={t('add')} description={t('description')} className="max-w-2xl">
        <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {inputField('firstName', { autoComplete: 'off', required: true })}
            {inputField('lastName', { autoComplete: 'off', required: true })}
            {inputField('email', { type: 'email', autoComplete: 'off', required: true })}
            {inputField('phoneNumber', { type: 'tel', autoComplete: 'off' })}
            <Controller
              control={form.control}
              name="preferredLanguage"
              render={({ field }) => (
                <Field label={t('language')}>
                  {(control) => (
                    <Select
                      triggerProps={control}
                      options={locales.map((locale) => ({
                        value: locale,
                        label: t(`languages.${locale}`),
                      }))}
                      value={field.value}
                      onValueChange={field.onChange}
                    />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="supplierId"
              render={({ field }) => (
                <SupplierSelect value={field.value} onChange={field.onChange} />
              )}
            />
          </div>
          <p>{password ? t('passwordPreview', { password }) : t('passwordRule')}</p>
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
