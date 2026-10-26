import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, Field, Input, Select, Textarea, useToast } from '@/shared/ui';
import { useAdjustStock } from '@/features/catalog/api/mutations';
import {
  emptyStockForm,
  stockChangeOf,
  stockFormSchema,
  stockModes,
  stockReasons,
  type StockFormInput,
  type StockFormValues,
} from '@/features/catalog/schemas/stockSchema';
import { ToggleChip } from '@/features/catalog/components/ToggleChip';

type StockAdjustFormProps = {
  productId: string;
  variantId: string;
  onHand: number;
  onDone: () => void;
};

/** Add, remove or count, with a reason and a note; shows the stock it will leave. */
export function StockAdjustForm({ productId, variantId, onHand, onDone }: StockAdjustFormProps) {
  const t = useTranslations('products.stock');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const adjust = useAdjustStock(productId, variantId);
  const schema = useMemo(() => stockFormSchema(onHand), [onHand]);
  const form = useForm<StockFormInput, unknown, StockFormValues>({
    resolver: zodResolver(schema),
    defaultValues: emptyStockForm,
  });
  const { errors } = form.formState;
  const [mode, quantity] = useWatch({ control: form.control, name: ['mode', 'quantity'] });
  const typed = /^\d{1,6}$/.test(quantity) ? Number(quantity) : null;
  const after =
    typed === null
      ? null
      : mode === 'add'
        ? onHand + typed
        : mode === 'remove'
          ? onHand - typed
          : typed;

  const submit = form.handleSubmit((values) => {
    const change = stockChangeOf(values, onHand);
    adjust.mutate(change, {
      onSuccess: (stock) => {
        toast(t('saved', { onHand: stock.quantityOnHand }));
        onDone();
      },
    });
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <div role="group" aria-label={t('modeLabel')} className="flex flex-wrap gap-2">
        {stockModes.map((option) => (
          <ToggleChip
            key={option}
            pressed={option === mode}
            onClick={() => {
              form.setValue('mode', option);
              form.setValue('reason', stockReasons[option][0] ?? 'Adjustment');
              form.clearErrors('quantity');
            }}
          >
            {t(`mode.${option}`)}
          </ToggleChip>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label={mode === 'count' ? t('counted') : t('quantity')}
          hint={after === null ? undefined : t('after', { onHand: after })}
          error={errors.quantity?.message}
        >
          {(props) => (
            <Input
              {...props}
              {...form.register('quantity')}
              inputMode="numeric"
              autoComplete="off"
            />
          )}
        </Field>
        {mode !== 'count' && (
          <Controller
            control={form.control}
            name="reason"
            render={({ field }) => (
              <Field label={t('reason')}>
                {(props) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    options={stockReasons[mode].map((reason) => ({
                      value: reason,
                      label: t(`type.${reason}`),
                    }))}
                    triggerProps={{ ...props, ref: field.ref }}
                  />
                )}
              </Field>
            )}
          />
        )}
      </div>
      <Field label={t('note')} hint={t('noteHint')} error={errors.note?.message}>
        {(props) => <Textarea {...props} {...form.register('note')} rows={2} />}
      </Field>
      {adjust.isError && (
        <p role="alert" className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge">
          {userMessage(adjust.error, tErrors)}
        </p>
      )}
      <Button type="submit" loading={adjust.isPending} className="self-end">
        {t('submit')}
      </Button>
    </form>
  );
}
