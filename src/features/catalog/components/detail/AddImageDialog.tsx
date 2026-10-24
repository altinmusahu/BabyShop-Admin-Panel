import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  Field,
  Select,
  Switch,
  useToast,
} from '@/shared/ui';
import { useAddImage } from '@/features/catalog/api/mutations';
import type { Variant } from '@/features/catalog/api/schemas';
import { variantLabel } from '@/features/catalog/lib/variant';
import {
  imageSchema,
  type ImageFormInput,
  type ImageValues,
} from '@/features/catalog/schemas/productSchema';
import { ImageFileField } from './ImageFileField';

type AddImageDialogProps = {
  productId: string;
  variants: Variant[];
  /** The first image becomes the main one by default. */
  firstImage: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** "+ Ajouter une image": the file, the variant it shows, and whether it is the main photo. */
export function AddImageDialog({
  productId,
  variants,
  firstImage,
  open,
  onOpenChange,
}: AddImageDialogProps) {
  const t = useTranslations('products.images');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const add = useAddImage(productId);
  const form = useForm<ImageFormInput, unknown, ImageValues>({
    resolver: zodResolver(imageSchema),
    defaultValues: {
      productVariantId: variants.length === 1 ? (variants[0]?.id ?? '') : '',
      isPrimary: firstImage,
      image: null,
    },
  });
  const { errors } = form.formState;
  const image = useWatch({ control: form.control, name: 'image' });

  // The schema refuses a missing file, so `file` is always there once it passes.
  const submit = form.handleSubmit(({ productVariantId, isPrimary, image: file }) => {
    add.mutate(
      { productVariantId, isPrimary, image: file },
      {
        onSuccess: () => {
          toast(t('added'));
          onOpenChange(false);
        },
      },
    );
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('addTitle')} description={t('addDescription')}>
        <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
          <ImageFileField
            file={image}
            error={errors.image?.message}
            onFileChange={(file) => {
              form.setValue('image', file, { shouldValidate: true });
            }}
          />
          <Controller
            control={form.control}
            name="productVariantId"
            render={({ field }) => (
              <Field
                label={t('variant')}
                hint={t('variantHint')}
                error={errors.productVariantId?.message}
              >
                {(props) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    placeholder={t('chooseVariant')}
                    options={variants.map((variant) => ({
                      value: variant.id,
                      label: variantLabel(variant),
                    }))}
                    triggerProps={{ ...props, ref: field.ref }}
                  />
                )}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="isPrimary"
            render={({ field }) => (
              <Switch
                label={t('isPrimary')}
                checked={field.value}
                onCheckedChange={field.onChange}
              />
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
