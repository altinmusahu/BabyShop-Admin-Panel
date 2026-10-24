import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Field,
  Input,
  useToast,
} from '@/shared/ui';
import { useCreateBrand } from '@/features/catalog/api/mutations';
import {
  brandSchema,
  emptyBrand,
  LOGO_EXTENSIONS,
  slugFromName,
  type BrandFormInput,
  type BrandValues,
} from '@/features/catalog/schemas/brandSchema';

/** "+ Nouvelle marque": a name and an optional logo file; the slug is made from the name. */
export function NewBrandDialog() {
  const t = useTranslations('products.brands');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const create = useCreateBrand();
  const form = useForm<BrandFormInput, unknown, BrandValues>({
    resolver: zodResolver(brandSchema),
    defaultValues: emptyBrand,
  });
  const { errors } = form.formState;

  const close = () => {
    setOpen(false);
    form.reset(emptyBrand);
    create.reset();
  };

  const submit = form.handleSubmit((values) => {
    create.mutate(
      { ...values, slug: slugFromName(values.name) },
      {
        onSuccess: () => {
          toast(t('created', { name: values.name }));
          close();
        },
      },
    );
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) setOpen(true);
        else close();
      }}
    >
      <DialogTrigger asChild>
        <Button>{t('new')}</Button>
      </DialogTrigger>
      <DialogContent title={t('newTitle')} description={t('newDescription')}>
        <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
          <Field label={t('form.name')} error={errors.name?.message}>
            {(control) => <Input {...control} {...form.register('name')} autoComplete="off" />}
          </Field>
          <Field label={t('form.logo')} hint={t('form.logoHint')} error={errors.logo?.message}>
            {(control) => (
              <Input
                {...control}
                {...form.register('logo')}
                type="file"
                accept={LOGO_EXTENSIONS.join(',')}
                className="py-2.5 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-tint-ciel file:px-4 file:py-1.5 file:font-bold file:text-encre"
              />
            )}
          </Field>
          {create.isError && (
            <p role="alert" className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge">
              {userMessage(create.error, tErrors)}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-3">
            <DialogClose asChild>
              <Button variant="ghost">{tCommon('cancel')}</Button>
            </DialogClose>
            <Button type="submit" loading={create.isPending}>
              {t('create')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
