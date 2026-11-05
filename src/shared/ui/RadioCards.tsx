import { RadioGroup } from 'radix-ui';
import type { Ref } from 'react';
import { cn } from '@/shared/lib/cn';

type RadioCardOption = { value: string; label: string; description?: string | undefined };

type RadioCardsProps = {
  /** Names the group for screen readers (the card or field title). */
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly RadioCardOption[];
  /** The first card, so a form can focus the group. */
  ref?: Ref<HTMLButtonElement>;
  className?: string;
};

/** One choice among a few, each a card with a line of explanation ("Ouverte", "Maintenance"). */
export function RadioCards({
  label,
  value,
  onValueChange,
  options,
  ref,
  className,
}: RadioCardsProps) {
  return (
    <RadioGroup.Root
      aria-label={label}
      value={value}
      onValueChange={onValueChange}
      className={cn('grid gap-3 sm:grid-cols-3', className)}
    >
      {options.map((option, index) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          {...(index === 0 && ref ? { ref } : {})}
          className="flex cursor-pointer flex-col items-start gap-1 rounded-field border-2 border-line bg-white px-4 py-3 text-left transition-colors hover:border-pervenche data-[state=checked]:border-deep data-[state=checked]:bg-lilas"
        >
          <span className="flex items-center gap-2 font-bold">
            <span className="grid size-4 shrink-0 place-items-center rounded-full border-2 border-encre/60">
              <RadioGroup.Indicator className="size-2 rounded-full bg-deep" />
            </span>
            {option.label}
          </span>
          {option.description && (
            <span className="text-small text-encre/75">{option.description}</span>
          )}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
