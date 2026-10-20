import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

const pillVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-small font-extrabold whitespace-nowrap tabular-nums',
  {
    variants: {
      tone: {
        /** Gift, due date. */
        coeur: 'bg-tint-coeur text-coeur-ink',
        /** Information: paid, baby's age, to translate. */
        ciel: 'bg-tint-ciel text-deep',
        /** Waiting, low stock, invoice. */
        soleil: 'bg-tint-soleil text-ambre',
        /** Done, in stock, online, birth list. */
        menthe: 'bg-tint-menthe text-sapin',
        /** Sold out, failed, needs action now. */
        rouge: 'bg-tint-rouge text-rouge',
        neutral: 'bg-white text-encre ring-2 ring-line ring-inset',
      },
    },
    defaultVariants: { tone: 'ciel' },
  },
);

export type StatusTone = NonNullable<VariantProps<typeof pillVariants>['tone']>;

type StatusPillProps = ComponentProps<'span'> & VariantProps<typeof pillVariants>;

/** Small status label on a tint ("Payée", "Terme 14.02.2027", "3 restants"). */
export function StatusPill({ tone, className, ...props }: StatusPillProps) {
  return <span className={cn(pillVariants({ tone }), className)} {...props} />;
}
