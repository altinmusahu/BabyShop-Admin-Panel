import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  Field,
  Input,
  Select,
  useToast,
} from '@/shared/ui';
import { useAddVariant } from '@/features/catalog/api/mutations';
import { catalogQueries } from '@/features/catalog/api/queries';
import {
  emptyVariant,
  toNewVariant,
  variantSchema,
  type VariantFormInput,
  type VariantValues,
} from '@/features/catalog/schemas/productSchema';

/** A Select needs a value for "no age"; the form keeps it empty. */
const NO_AGE = 'aucun';

type AddVariantDialogProps = {
  productId: string;
  /** Where the new variant goes: after the existing ones. */
  sortOrder: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** "+ Ajouter une variante": barcode, size, colour, age, price and weight. */
export function AddVariantDialog({
  productId,
  sortOrder,
  open,
  onOpenChange,
}: AddVariantDialogProps) {
  const t = useTranslations('products.variants');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const ageRanges = useQuery(catalogQueries.ageRanges());
  const add = useAddVariant(productId);
  const form = useForm<VariantFormInput, unknown, VariantValues>({
    resolver: zodResolver(variantSchema),
    defaultValues: emptyVariant,
  });
  const { errors } = form.formState;

  const submit = form.handleSubmit((values) => {
    add.mutate(toNewVariant(values, sortOrder), {
      onSuccess: () => {
        toast(t('added', { barcode: values.barcode }));
        onOpenChange(false);
      },
    });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('addTitle')} description={t('addDescription')}>
        <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
          <Field label={t('barcode')} hint={t('barcodeHint')} error={errors.barcode?.message}>
            {(props) => <Input {...props} {...form.register('barcode')} autoComplete="off" />}
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t('size')} error={errors.size?.message}>
              {(props) => <Input {...props} {...form.register('size')} />}
            </Field>
            <Field label={t('color')} error={errors.color?.message}>
              {(props) => <Input {...props} {...form.register('color')} />}
            </Field>
            <Field label={t('price')} hint={t('priceHint')} error={errors.price?.message}>
              {(props) => <Input {...props} {...form.register('price')} inputMode="decimal" />}
            </Field>
            <Field label={t('weight')} hint={t('weightHint')} error={errors.weightGrams?.message}>
              {(props) => (
                <Input {...props} {...form.register('weightGrams')} inputMode="numeric" />
              )}
            </Field>
          </div>
          <Controller
            control={form.control}
            name="ageRangeId"
            render={({ field }) => (
              <Field label={t('ageRange')}>
                {(props) => (
                  <Select
                    value={field.value || NO_AGE}
                    onValueChange={(value) => {
                      field.onChange(value === NO_AGE ? '' : value);
                    }}
                    options={[
                      { value: NO_AGE, label: t('noAgeRange') },
                      ...(ageRanges.data ?? []).map((range) => ({
                        value: range.id,
                        label: range.label ?? range.code,
                      })),
                    ]}
                    triggerProps={{ ...props, ref: field.ref }}
                  />
                )}
              </Field>
            )}
          />
          {add.isError && (
            <p role="alert" className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge">
              {userMessage(add.error, tErrors)}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-3">
            <DialogClose asChild>
              <Button variant="ghost">{tCommon('cancel')}</Button>
            </DialogClose>
            <Button type="submit" loading={add.isPending}>
              {t('submit')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
