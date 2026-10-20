import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { ChevronIcon } from './icons';

type PaginationProps = {
  page: number;
  totalPages: number;
  /** URL of a page, e.g. the same listing with `?page=2`. */
  hrefFor: (page: number) => string;
  className?: string;
};

const itemClass =
  'grid size-11 place-items-center rounded-full text-ui font-extrabold ring-2 ring-line ring-inset transition-colors';

/** `‹ 1 2 3 ›` under a list. Pages are links, so they can be opened in a new tab. */
export function Pagination({ page, totalPages, hrefFor, className }: PaginationProps) {
  const t = useTranslations('common');
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav aria-label={t('pagination')} className={cn('flex justify-center', className)}>
      <ul className="flex flex-wrap items-center gap-2">
        <li>
          <Edge page={page - 1} disabled={page <= 1} label={t('previousPage')} hrefFor={hrefFor}>
            <ChevronIcon direction="left" className="size-5" />
          </Edge>
        </li>
        {pages.map((number) => (
          <li key={number}>
            <Link
              to={hrefFor(number)}
              aria-current={number === page ? 'page' : undefined}
              aria-label={t('pageNumber', { page: number })}
              className={cn(
                itemClass,
                number === page
                  ? 'bg-encre text-white ring-encre'
                  : 'bg-white hover:ring-pervenche',
              )}
            >
              {number}
            </Link>
          </li>
        ))}
        <li>
          <Edge
            page={page + 1}
            disabled={page >= totalPages}
            label={t('nextPage')}
            hrefFor={hrefFor}
          >
            <ChevronIcon className="size-5" />
          </Edge>
        </li>
      </ul>
    </nav>
  );
}

type EdgeProps = {
  page: number;
  disabled: boolean;
  label: string;
  hrefFor: (page: number) => string;
  children: ReactNode;
};

function Edge({ page, disabled, label, hrefFor, children }: EdgeProps) {
  if (disabled) {
    return (
      <span aria-hidden="true" className={cn(itemClass, 'bg-white opacity-40')}>
        {children}
      </span>
    );
  }
  return (
    <Link
      to={hrefFor(page)}
      aria-label={label}
      className={cn(itemClass, 'bg-white hover:ring-pervenche')}
    >
      {children}
    </Link>
  );
}
