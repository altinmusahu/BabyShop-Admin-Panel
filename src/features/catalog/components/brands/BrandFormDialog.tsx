import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  Field,
  Input,
  Switch,
  useToast,
} from '@/shared/ui';
import { useCreateBrand, useUpdateBrand } from '@/features/catalog/api/mutations';
import type { Brand } from '@/features/catalog/api/schemas';
import {
  brandFormFor,
  brandSchema,
  emptyBrand,
  slugFromName,
  type BrandFormInput,
  type BrandValues,
} from '@/features/catalog/schemas/brandSchema';
import { LogoField } from './LogoField';

type BrandFormDialogProps = {
  /** The brand to edit; none to create one. */
  brand?: Brand;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Create or edit a brand: name, slug, active (edit) and the logo with its preview. */
export function BrandFormDialog({ brand, open, onOpenChange }: BrandFormDialogProps) {
  const t = useTranslations('products.brands');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const create = useCreateBrand();
  const update = useUpdateBrand();
  const saving = brand ? update : create;
  const form = useForm<BrandFormInput, unknown, BrandValues>({
    resolver: zodResolver(brandSchema),
    defaultValues: brand ? brandFormFor(brand) : emptyBrand,
  });
  const { errors } = form.formState;
  const logo = useWatch({ control: form.control, name: 'logo' });
  const removeLogo = useWatch({ control: form.control, name: 'removeLogo' });
  // A new brand's slug follows its name until typed by hand; an existing slug is never rewritten.
  const [slugEdited, setSlugEdited] = useState(Boolean(brand));

  const submit = form.handleSubmit((values) => {
    const done = () => {
      toast(t(brand ? 'updated' : 'created', { name: values.name }));
      onOpenChange(false);
    };
    if (brand) update.mutate({ id: brand.id, ...values }, { onSuccess: done });
    else create.mutate(values, { onSuccess: done });
  });

  const name = form.register('name', {
    onChange: (event: { target: { value: string } }) => {
      if (!slugEdited) form.setValue('slug', slugFromName(event.target.value));
    },
  });
  const slug = form.register('slug', {
    onChange: () => {
      setSlugEdited(true);
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={brand ? t('editTitle', { name: brand.name }) : t('newTitle')}
        description={brand ? t('editDescription') : t('newDescription')}
      >
        <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
          <Field label={t('form.name')} error={errors.name?.message}>
            {(control) => <Input {...control} {...name} autoComplete="off" />}
          </Field>
          <Field label={t('form.slug')} hint={t('form.slugHint')} error={errors.slug?.message}>
            {(control) => <Input {...control} {...slug} autoComplete="off" spellCheck={false} />}
          </Field>
          {brand && (
            <Controller
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <Switch
                  label={t('form.isActive')}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
          )}
          <LogoField
            currentUrl={brand?.logoUrl ?? null}
            file={logo}
            removeLogo={removeLogo}
            error={errors.logo?.message}
            onFileChange={(file) => {
              form.setValue('logo', file, { shouldValidate: true });
            }}
            onRemoveChange={(remove) => {
              form.setValue('removeLogo', remove);
            }}
          />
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
              {brand ? t('save') : t('create')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
