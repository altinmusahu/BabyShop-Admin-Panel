import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { useTranslations } from 'use-intl';
import { buttonVariants, EmptyState, ErrorNotice } from '@/shared/ui';

/**
 * A page that failed, inside the layout: not found, not for this account (admins only, or a shop
 * screen for a supplier), or a load that went wrong.
 */
export function RouteError() {
  const t = useTranslations('errors');
  const error = useRouteError();
  const back = (
    <Link to="/" className={buttonVariants({ variant: 'ghost' })}>
      {t('backToDashboard')}
    </Link>
  );

  if (isRouteErrorResponse(error) && error.status === 403) {
    return (
      <EmptyState
        className="bg-white"
        title={t('forbiddenTitle')}
        body={t('forbiddenBody')}
        action={back}
      />
    );
  }
  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <EmptyState
        className="bg-white"
        title={t('notFoundTitle')}
        body={t('notFoundBody')}
        action={back}
      />
    );
  }
  return (
    <div className="flex flex-col items-center gap-6">
      <ErrorNotice
        error={error}
        onRetry={() => {
          window.location.reload();
        }}
        className="w-full"
      />
      {back}
    </div>
  );
}
