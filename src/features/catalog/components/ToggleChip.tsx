import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

type ToggleChipProps = Omit<ComponentProps<'button'>, 'type'> & { pressed: boolean };

/** An on/off pill (an age range, a language): Encre when on, Ciel tint when off. */
export function ToggleChip({ pressed, className, ...props }: ToggleChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-4 font-display text-ui font-semibold whitespace-nowrap transition-colors',
        pressed ? 'bg-encre text-white' : 'bg-tint-ciel text-encre hover:bg-ciel',
        className,
      )}
      {...props}
    />
  );
}
