import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

type PageHeaderProps = {
  title: string;
  /** Above the title: breadcrumbs. */
  eyebrow?: ReactNode;
  /** Under the title: the date, a badge. */
  meta?: ReactNode;
  /** Right-hand side: search, buttons, the sample badge. */
  actions?: ReactNode;
  className?: string;
};

/** The page's `<h1>` with what belongs next to it. Wraps under the title on narrow screens. */
export function PageHeader({ title, eyebrow, meta, actions, className }: PageHeaderProps) {
  return (
    <header className={cn('flex flex-wrap items-start justify-between gap-4', className)}>
      <div className="flex min-w-0 flex-col gap-1">
        {eyebrow}
        <h1 className="text-title font-semibold">{title}</h1>
        {meta && <div className="flex flex-wrap items-center gap-2 text-body">{meta}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}
