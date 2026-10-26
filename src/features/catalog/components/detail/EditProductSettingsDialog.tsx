import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, Dialog, DialogClose, DialogContent, useToast } from '@/shared/ui';
import { useUpdateProduct } from '@/features/catalog/api/mutations';
import type { ProductDetail } from '@/features/catalog/api/schemas';
import {
  productSettingsSchema,
  settingsFormFor,
  toProductSettings,
  type ProductSettingsFormInput,
  type ProductSettingsValues,
} from '@/features/catalog/schemas/productSchema';
import { ProductSettingsFields } from '../ProductSettingsFields';

type EditProductSettingsDialogProps = {
  product: ProductDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Category, brand, status, VAT, labels and publication; the texts are not touched. */
export function EditProductSettingsDialog({
  product,
  open,
  onOpenChange,
}: EditProductSettingsDialogProps) {
  const t = useTranslations('products.detail');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const update = useUpdateProduct(product.productId);
  const form = useForm<ProductSettingsFormInput, unknown, ProductSettingsValues>({
    resolver: zodResolver(productSettingsSchema),
    defaultValues: settingsFormFor(product),
  });

  const submit = form.handleSubmit((values) => {
    update.mutate(toProductSettings(values), {
      onSuccess: () => {
        toast(t('settingsSaved'));
        onOpenChange(false);
      },
    });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={t('editSettingsTitle')}
        description={t('editSettingsDescription')}
        className="max-w-2xl"
      >
        <FormProvider {...form}>
          <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
            <ProductSettingsFields />
            {update.isError && (
              <p
                role="alert"
                className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge"
              >
                {userMessage(update.error, tErrors)}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-3">
              <DialogClose asChild>
                <Button variant="ghost">{tCommon('cancel')}</Button>
              </DialogClose>
              <Button type="submit" loading={update.isPending}>
                {t('save')}
              </Button>
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
