import { Switch as RadixSwitch } from 'radix-ui';
import { useId } from 'react';
import { cn } from '@/shared/lib/cn';

type SwitchProps = {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
};

/** On/off row (newsletter, SMS…): the label on the left, the switch on the right. */
export function Switch({ label, checked, onCheckedChange, disabled, className }: SwitchProps) {
  const id = useId();

  return (
    <div className={cn('flex min-h-14 items-center justify-between gap-4', className)}>
      <label htmlFor={id} className="cursor-pointer font-bold">
        {label}
      </label>
      <RadixSwitch.Root
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        className="relative h-8 w-14 shrink-0 cursor-pointer rounded-full bg-line transition-colors disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-deep"
      >
        <RadixSwitch.Thumb className="block size-6 translate-x-1 rounded-full bg-white transition-transform duration-200 ease-bounce data-[state=checked]:translate-x-7" />
      </RadixSwitch.Root>
    </div>
  );
}
