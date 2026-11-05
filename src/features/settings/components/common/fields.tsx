import { useId, type ComponentProps } from 'react';
import {
  Controller,
  useController,
  type FieldPathByValue,
  type FieldValues,
} from 'react-hook-form';
import { cn } from '@/shared/lib/cn';
import { Field, Input, RadioCards, Select, Switch } from '@/shared/ui';

/**
 * Form controls bound to the page's form by name. Each page pins them to its form's values,
 * `const Text = TextField<ShopFormInput>`, so a misspelt name fails the type check.
 */

type Option = { value: string; label: string; description?: string | undefined };

type TextFieldProps<T extends FieldValues> = Omit<
  ComponentProps<'input'>,
  'name' | 'value' | 'onChange' | 'onBlur' | 'ref' | 'id'
> & {
  name: FieldPathByValue<T, string>;
  label: string;
  hint?: string | undefined;
  /** Shown inside the field: `CHF` before the value, `jours` or `%` after it. */
  unit?: { text: string; position: 'start' | 'end' };
};

export function TextField<T extends FieldValues>({
  name,
  label,
  hint,
  unit,
  className,
  ...inputProps
}: TextFieldProps<T>) {
  const { field, fieldState } = useController<T>({ name });
  const unitId = useId();

  return (
    <Field label={label} hint={hint} error={fieldState.error?.message} className={className ?? ''}>
      {(control) => (
        <div className="relative">
          <Input
            {...inputProps}
            {...control}
            aria-describedby={
              [control['aria-describedby'], unit && unitId].filter(Boolean).join(' ') || undefined
            }
            name={field.name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            className={cn(unit?.position === 'start' && 'pl-14')}
            // Room for the unit after the value, however long it is in this language.
            style={
              unit?.position === 'end'
                ? { paddingRight: `${String(unit.text.length * 0.55 + 1.75)}rem` }
                : undefined
            }
          />
          {unit && (
            <span
              id={unitId}
              className={cn(
                'pointer-events-none absolute inset-y-0 flex items-center text-body text-encre/70',
                unit.position === 'start' ? 'left-4' : 'right-4',
              )}
            >
              {unit.text}
            </span>
          )}
        </div>
      )}
    </Field>
  );
}

type SelectFieldProps<T extends FieldValues> = {
  name: FieldPathByValue<T, string>;
  label: string;
  hint?: string | undefined;
  options: readonly Option[];
};

export function SelectField<T extends FieldValues>({
  name,
  label,
  hint,
  options,
}: SelectFieldProps<T>) {
  const { field, fieldState } = useController<T>({ name });

  return (
    <Field label={label} hint={hint} error={fieldState.error?.message}>
      {(control) => (
        <Select
          value={field.value}
          onValueChange={field.onChange}
          options={options}
          triggerProps={{ ...control, ref: field.ref, onBlur: field.onBlur }}
        />
      )}
    </Field>
  );
}

type SwitchFieldProps<T extends FieldValues> = {
  name: FieldPathByValue<T, boolean>;
  label: string;
  description?: string | undefined;
  /** In a table row: the row says what it is, the label is for screen readers. */
  hideLabel?: boolean;
  disabled?: boolean;
};

export function SwitchField<T extends FieldValues>({ name, ...props }: SwitchFieldProps<T>) {
  const { field } = useController<T>({ name });

  return <Switch {...props} checked={field.value} onCheckedChange={field.onChange} />;
}

type RadioFieldProps<T extends FieldValues> = {
  name: FieldPathByValue<T, string>;
  label: string;
  options: readonly Option[];
  className?: string;
};

export function RadioField<T extends FieldValues>({ name, ...props }: RadioFieldProps<T>) {
  return (
    <Controller<T>
      name={name}
      render={({ field }) => (
        <RadioCards {...props} value={field.value} onValueChange={field.onChange} ref={field.ref} />
      )}
    />
  );
}
