import { Switch as RadixSwitch } from 'radix-ui';
import { useId } from 'react';
import { cn } from '@/shared/lib/cn';

type SwitchProps = {
  label: string;
  /** A line under the label ("Comme en caisse, le total est arrondi à CHF 0.05"). */
  description?: string | undefined;
  /** The row's text is shown elsewhere (a table cell): the label is for screen readers only. */
  hideLabel?: boolean;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
};

/** On/off row (newsletter, SMS…): the label on the left, the switch on the right. */
export function Switch({
  label,
  description,
  hideLabel = false,
  checked,
  onCheckedChange,
  disabled,
  className,
}: SwitchProps) {
  const id = useId();
  const descriptionId = `${id}-description`;

  const control = (
    <RadixSwitch.Root
      id={id}
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      aria-describedby={description ? descriptionId : undefined}
      className="relative h-8 w-14 shrink-0 cursor-pointer rounded-full bg-line transition-colors disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-deep"
    >
      <RadixSwitch.Thumb className="block size-6 translate-x-1 rounded-full bg-white transition-transform duration-200 ease-bounce data-[state=checked]:translate-x-7" />
    </RadixSwitch.Root>
  );

  if (hideLabel) {
    return (
      <span className={cn('inline-flex', className)}>
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        {control}
      </span>
    );
  }

  return (
    <div className={cn('flex min-h-14 items-center justify-between gap-4', className)}>
      <div className="flex min-w-0 flex-col">
        <label htmlFor={id} className="cursor-pointer font-bold">
          {label}
        </label>
        {description && (
          <p id={descriptionId} className="text-small text-encre/75">
            {description}
          </p>
        )}
      </div>
      {control}
    </div>
  );
}
