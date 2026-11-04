import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form';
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
import { useCreateCoupon, useUpdateCoupon } from '../api/mutations';
import { discountTypes, type Coupon } from '../api/schemas';
import {
  couponFormFor,
  couponSchema,
  emptyCoupon,
  toNewCoupon,
  type CouponFormInput,
  type CouponValues,
} from '../schemas/couponSchema';
import { CouponRulesFields } from './CouponRulesFields';

type CouponFormDialogProps = {
  /** Edit this code; without it, the dialog creates one. */
  coupon?: Coupon;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Create or edit a promo code: the code and its discount, then when and for whom it works. */
export function CouponFormDialog({ coupon, open, onOpenChange }: CouponFormDialogProps) {
  const t = useTranslations('promoCodes');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const create = useCreateCoupon();
  const update = useUpdateCoupon();
  const saving = coupon ? update : create;
  const form = useForm<CouponFormInput, unknown, CouponValues>({
    resolver: zodResolver(couponSchema),
    defaultValues: coupon ? couponFormFor(coupon) : emptyCoupon,
  });
  const { errors } = form.formState;
  const discountType = useWatch({ control: form.control, name: 'discountType' });
  const percentage = discountType === 'Percentage';

  const submit = form.handleSubmit((values) => {
    const done = () => {
      toast(t(coupon ? 'updated' : 'created', { code: values.code }));
      onOpenChange(false);
    };
    const body = toNewCoupon(values);
    if (coupon) update.mutate({ id: coupon.id, ...body }, { onSuccess: done });
    else create.mutate(body, { onSuccess: done });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={coupon ? t('editTitle', { code: coupon.code }) : t('newTitle')}
        description={coupon ? t('editDescription') : t('newDescription')}
        className="max-w-2xl"
      >
        <FormProvider {...form}>
          <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t('form.code')} hint={t('form.codeHint')} error={errors.code?.message}>
                {(control) => (
                  <Input
                    {...control}
                    {...form.register('code')}
                    autoComplete="off"
                    spellCheck={false}
                    className="uppercase"
                  />
                )}
              </Field>
              <Field
                label={t('form.description')}
                hint={t('form.optional')}
                error={errors.description?.message}
              >
                {(control) => <Input {...control} {...form.register('description')} />}
              </Field>
              <Controller
                control={form.control}
                name="discountType"
                render={({ field }) => (
                  <Field label={t('form.discountType')}>
                    {(control) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                        triggerProps={{ ...control, ref: field.ref }}
                        options={discountTypes.map((type) => ({
                          value: type,
                          label: t(`discountType.${type}`),
                        }))}
                      />
                    )}
                  </Field>
                )}
              />
              <Field
                label={percentage ? t('form.valuePercent') : t('form.valueChf')}
                error={errors.value?.message}
              >
                {(control) => (
                  <Input {...control} {...form.register('value')} inputMode="decimal" />
                )}
              </Field>
              {percentage && (
                <Field
                  label={t('form.maxDiscount')}
                  hint={t('form.maxDiscountHint')}
                  error={errors.maxDiscountAmount?.message}
                >
                  {(control) => (
                    <Input
                      {...control}
                      {...form.register('maxDiscountAmount')}
                      inputMode="decimal"
                    />
                  )}
                </Field>
              )}
            </div>
            <CouponRulesFields />
            {saving.isError && (
              <p
                role="alert"
                className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge"
              >
                {userMessage(saving.error, tErrors)}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-3">
              <DialogClose asChild>
                <Button variant="ghost">{tCommon('cancel')}</Button>
              </DialogClose>
              <Button type="submit" loading={saving.isPending}>
                {coupon ? t('save') : t('create')}
              </Button>
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
