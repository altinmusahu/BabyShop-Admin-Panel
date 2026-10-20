import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

const cardVariants = cva('rounded-card', {
  variants: {
    tone: {
      /** White panel with a hairline: tables, forms, side panels. */
      white: 'bg-white ring-2 ring-line ring-inset',
      soleil: 'bg-tint-soleil',
      menthe: 'bg-tint-menthe',
      ciel: 'bg-tint-ciel',
      coeur: 'bg-tint-coeur',
    },
    padding: {
      none: '',
      md: 'p-5 sm:p-7',
    },
  },
  defaultVariants: { tone: 'white', padding: 'md' },
});

type CardProps = ComponentProps<'div'> & VariantProps<typeof cardVariants>;

/** A rounded panel (24px, no shadow). Tints separate content; white cards carry a hairline. */
export function Card({ tone, padding, className, ...props }: CardProps) {
  return <div className={cn(cardVariants({ tone, padding }), className)} {...props} />;
}

/** Title of a card, Fredoka 23. */
export function CardTitle({ className, children, ...props }: ComponentProps<'h2'>) {
  return (
    <h2 className={cn('text-heading font-medium', className)} {...props}>
      {children}
    </h2>
  );
}
