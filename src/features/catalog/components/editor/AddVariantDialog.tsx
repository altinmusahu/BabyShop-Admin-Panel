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
import { useAddVariant } from '@/features/catalog/api/mutations';
import {
  variantSchema,
  type VariantFormInput,
  type VariantFormValues,
} from '@/features/catalog/schemas/variantSchema';

const EMPTY: VariantFormInput = { size: '', color: '', sku: '', price: '' };

/** "+ Ajouter une taille": a small form in a dialog. */
export function AddVariantDialog({ productId }: { productId: string }) {
  const t = useTranslations('products.variants');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const addVariant = useAddVariant(productId);
  const form = useForm<VariantFormInput, unknown, VariantFormValues>({
    resolver: zodResolver(variantSchema),
    defaultValues: EMPTY,
  });
  const { errors } = form.formState;

  const submit = form.handleSubmit((values) => {
    addVariant.mutate(values, {
      onSuccess: () => {
        toast(t('added', { size: values.size }));
        form.reset(EMPTY);
        setOpen(false);
      },
    });
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="link cursor-pointer text-body">
          {t('add')}
        </button>
      </DialogTrigger>
      <DialogContent title={t('dialogTitle')}>
        <form
          noValidate
          // The dialog is portalled out of the product form, but React events still bubble to it.
          onSubmit={(event) => {
            event.stopPropagation();
            void submit(event);
          }}
          className="grid gap-4 sm:grid-cols-2"
        >
          <Field label={t('size')} error={errors.size?.message}>
            {(control) => <Input {...control} {...form.register('size')} />}
          </Field>
          <Field label={t('color')} error={errors.color?.message}>
            {(control) => <Input {...control} {...form.register('color')} />}
          </Field>
          <Field label={t('sku')} error={errors.sku?.message}>
            {(control) => (
              <Input
                {...control}
                {...form.register('sku')}
                spellCheck={false}
                autoCapitalize="characters"
              />
            )}
          </Field>
          <Field label={t('priceChf')} error={errors.price?.message}>
            {(control) => <Input {...control} {...form.register('price')} inputMode="decimal" />}
          </Field>
          {addVariant.isError && (
            <p
              role="alert"
              className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge sm:col-span-2"
            >
              {userMessage(addVariant.error, tErrors)}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-3 pt-2 sm:col-span-2">
            <DialogClose asChild>
              <Button variant="ghost">{tCommon('cancel')}</Button>
            </DialogClose>
            <Button type="submit" loading={addVariant.isPending}>
              {t('submit')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
