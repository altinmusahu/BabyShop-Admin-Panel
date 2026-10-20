import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

type EmptyStateProps = {
  title: string;
  body?: ReactNode;
  /** Buttons or links to move on. */
  action?: ReactNode;
  /** `h2` when the empty state is the page's main content below an `h1`. */
  headingLevel?: 'h2' | 'h3';
  className?: string;
};

/** Nothing to show (no results, nothing to prepare), said plainly with a way forward. */
export function EmptyState({
  title,
  body,
  action,
  headingLevel = 'h2',
  className,
}: EmptyStateProps) {
  const Heading = headingLevel;

  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 rounded-card bg-lilas px-6 py-12 text-center',
        className,
      )}
    >
      <Heading className="text-heading">{title}</Heading>
      {body && <div className="max-w-[34em] text-body">{body}</div>}
      {action && <div className="flex flex-wrap justify-center gap-3 pt-2">{action}</div>}
    </div>
  );
}
