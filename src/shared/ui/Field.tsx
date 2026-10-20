import { useId, type ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { isFormMessageKey } from '@/shared/lib/formMessages';

export type FieldControlProps = {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
};

type FieldProps = {
  label: string;
  hint?: string | undefined;
  /** A `forms.*` key from a Zod schema, or a sentence already written for customers. */
  error?: string | undefined;
  /** Shown at the end of the label row, e.g. "Mot de passe oublié ?". */
  labelAside?: ReactNode;
  className?: string;
  /** Renders the control with the ids and ARIA attributes that tie it to the label and messages. */
  children: (control: FieldControlProps) => ReactNode;
};

/** Label, optional hint and inline error under the control. */
export function Field({ label, hint, error, labelAside, className, children }: FieldProps) {
  const t = useTranslations('forms');
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ');

  const control: FieldControlProps = { id };
  if (describedBy) control['aria-describedby'] = describedBy;
  if (error) control['aria-invalid'] = true;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-3 px-1">
        <label htmlFor={id} className="text-ui font-bold">
          {label}
        </label>
        {labelAside}
      </div>
      {children(control)}
      {hint && (
        <p id={hintId} className="px-1 text-small">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="flex items-start gap-1.5 px-1 text-small font-bold">
          <ErrorDot />
          {isFormMessageKey(error) ? t(error) : error}
        </p>
      )}
    </div>
  );
}

function ErrorDot() {
  return (
    <svg viewBox="0 0 16 16" className="mt-0.5 size-4 shrink-0 text-coeur" aria-hidden="true">
      <circle cx="8" cy="8" r="8" fill="currentColor" />
      <path d="M8 4v5" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <circle cx="8" cy="11.75" r="1.1" fill="white" />
    </svg>
  );
}
