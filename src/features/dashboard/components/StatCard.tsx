import { cva, type VariantProps } from 'class-variance-authority';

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
};

/** A key figure on a tint: label and big Fredoka number. */
export function StatCard({ tone, label, value }: StatCardProps) {
  return (
    <div className={statVariants({ tone })}>
      <dt className="font-bold text-encre/80">{label}</dt>
      <dd className="flex flex-col gap-3">
        <span className="font-display text-figure font-semibold tabular-nums">{value}</span>
      </dd>
    </div>
  );
}
