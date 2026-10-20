import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

const statVariants = cva('flex flex-col gap-3 rounded-card p-6 sm:p-7', {
  variants: {
    tone: {
      soleil: 'bg-tint-soleil',
      menthe: 'bg-tint-menthe',
      ciel: 'bg-tint-ciel',
      coeur: 'bg-tint-coeur',
    },
  },
});

type StatCardProps = VariantProps<typeof statVariants> & {
  label: string;
  value: string;
  /** Under the figure: a trend in Sapin, or context in Encre. */
  note: ReactNode;
  noteTone?: 'good' | 'neutral';
};

/** A key figure on a tint: label, big Fredoka number, one line of context. */
export function StatCard({ tone, label, value, note, noteTone = 'neutral' }: StatCardProps) {
  return (
    <div className={statVariants({ tone })}>
      <dt className="font-bold text-encre/80">{label}</dt>
      <dd className="flex flex-col gap-3">
        <span className="font-display text-figure font-semibold tabular-nums">{value}</span>
        <span className={cn('font-bold', noteTone === 'good' ? 'text-sapin' : 'text-encre/80')}>
          {note}
        </span>
      </dd>
    </div>
  );
}
