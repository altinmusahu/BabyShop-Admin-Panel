import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & {
  label: ReactNode;
  /** Small text under the label. */
  hint?: ReactNode;
  /** A `forms.*` error already translated by the caller. */
  error?: string | undefined;
};

/** A native checkbox in Deep with its label; the whole row is the click target (≥44px). */
export function Checkbox({ label, hint, error, className, id, ...props }: CheckboxProps) {
  const errorId = id && error ? `${id}-error` : undefined;

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5 text-ui">
        <input
          type="checkbox"
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className="mt-0.5 size-5 shrink-0 cursor-pointer accent-deep"
          {...props}
        />
        <span className="flex flex-col gap-0.5">
          <span>{label}</span>
          {hint && <span className="text-small text-encre/70">{hint}</span>}
        </span>
      </label>
      {error && (
        <p id={errorId} className="pl-8 text-small font-bold">
          {error}
        </p>
      )}
    </div>
  );
}
