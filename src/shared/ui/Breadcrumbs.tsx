import { Link } from 'react-router';
import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';

type Crumb = { label: string; href?: string | undefined };

/** `Accueil / Vêtements / Body croisé`: the last crumb is the current page. */
export function Breadcrumbs({ items, className }: { items: readonly Crumb[]; className?: string }) {
  const t = useTranslations('common');

  return (
    <nav aria-label={t('breadcrumbs')} className={cn('text-small', className)}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${String(index)}`} className="flex items-center gap-1.5">
              {item.href && !last ? (
                <Link to={item.href} className="text-encre/70 hover:text-deep hover:underline">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? 'page' : undefined} className="font-extrabold">
                  {item.label}
                </span>
              )}
              {!last && (
                <span aria-hidden="true" className="text-encre/50">
                  /
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
