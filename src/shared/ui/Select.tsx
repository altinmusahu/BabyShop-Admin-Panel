import { Select as RadixSelect } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';
import { inputClassName } from './inputClassName';

type SelectProps = ComponentProps<typeof RadixSelect.Root> & {
  options: readonly { value: string; label: string }[];
  placeholder?: string;
  /** Receives the id and ARIA attributes from `<Field>`. */
  triggerProps?: ComponentProps<typeof RadixSelect.Trigger>;
};

export function Select({ options, placeholder, triggerProps, ...props }: SelectProps) {
  return (
    <RadixSelect.Root {...props}>
      <RadixSelect.Trigger
        {...triggerProps}
        className={cn(
          inputClassName,
          'flex cursor-pointer items-center justify-between gap-3 text-left',
          triggerProps?.className,
        )}
      >
        <RadixSelect.Value placeholder={placeholder} />
        <RadixSelect.Icon>
          <Chevron />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={6}
          className="z-50 max-h-[var(--radix-select-content-available-height)] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-card border-2 border-line bg-white p-1.5"
        >
          <RadixSelect.Viewport>
            {options.map((option) => (
              <RadixSelect.Item
                key={option.value}
                value={option.value}
                className="flex min-h-11 cursor-pointer items-center rounded-full px-4 text-ui font-bold text-encre outline-none select-none data-[highlighted]:bg-tint-soleil data-[state=checked]:bg-tint-ciel"
              >
                <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}

function Chevron() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      aria-hidden="true"
    >
      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
