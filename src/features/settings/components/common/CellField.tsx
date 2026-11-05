import { useId, type ComponentProps } from 'react';
import { Controller, type FieldPathByValue, type FieldValues } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { isFormMessageKey } from '@/shared/lib/formMessages';
import { Input } from '@/shared/ui';

type CellFieldProps<T extends FieldValues> = Omit<
  ComponentProps<'input'>,
  'name' | 'value' | 'onChange' | 'onBlur' | 'ref'
> & {
  name: FieldPathByValue<T, string>;
  /** The column header says what the field is; this names it for screen readers. */
  label: string;
  /** After the field: `%`. */
  unit?: string;
};

/** A compact field inside a table row, its error right under it. */
export function CellField<T extends FieldValues>({
  name,
  label,
  unit,
  ...props
}: CellFieldProps<T>) {
  const t = useTranslations('forms');
  const errorId = useId();

  return (
    <Controller<T>
      name={name}
      render={({ field, fieldState }) => {
        const error = fieldState.error?.message;
        return (
          <div className="flex flex-col gap-1">
            <span className="flex items-center gap-2">
              <Input
                {...props}
                aria-label={label}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
                className="min-h-10 w-full max-w-36 px-3 text-ui"
              />
              {unit && (
                <span aria-hidden="true" className="font-bold">
                  {unit}
                </span>
              )}
            </span>
            {error && (
              <p id={errorId} className="text-small font-bold text-rouge">
                {isFormMessageKey(error) ? t(error) : error}
              </p>
            )}
          </div>
        );
      }}
    />
  );
}
