import { cn } from '@/shared/lib/cn';

type CountBadgeProps = {
  count: number;
  /** Read instead of the bare number ("5 commandes à préparer"). */
  label: string;
  className?: string;
};

/** The Coeur dot with a number next to a navigation entry. Nothing when the count is zero. */
export function CountBadge({ count, label, className }: CountBadgeProps) {
  if (count <= 0) return null;
  return (
    <span
      className={cn(
        'inline-grid h-7 min-w-7 place-items-center rounded-full bg-coeur px-2 text-small font-extrabold text-white tabular-nums',
        className,
      )}
    >
      <span aria-hidden="true">{count}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}
