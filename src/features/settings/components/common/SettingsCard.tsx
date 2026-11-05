import { useId, type ReactNode } from 'react';
import { Card, CardTitle } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';

type SettingsCardProps = {
  title: string;
  description?: string;
  /** Right of the title: a button, a status. */
  aside?: ReactNode;
  tone?: 'white' | 'menthe';
  className?: string;
  children: ReactNode;
};

/** One group of settings ("Identité", "Moyens de paiement"): a titled region of the page. */
export function SettingsCard({
  title,
  description,
  aside,
  tone = 'white',
  className,
  children,
}: SettingsCardProps) {
  const id = useId();

  return (
    <Card tone={tone} className={cn('flex flex-col gap-5', className)}>
      <section aria-labelledby={id} className="flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <CardTitle id={id}>{title}</CardTitle>
            {description && <p className="text-ui text-encre/75">{description}</p>}
          </div>
          {aside}
        </div>
        {children}
      </section>
    </Card>
  );
}

/** Switch rows and lines separated by hairlines. */
export function Rows({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex flex-col divide-y-2 divide-line', className)}>{children}</div>;
}

/** Two or three fields side by side on wide screens. */
export function FieldGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('grid gap-5 sm:grid-cols-2', className)}>{children}</div>;
}
