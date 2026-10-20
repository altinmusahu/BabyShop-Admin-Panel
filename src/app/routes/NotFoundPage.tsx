import { Link } from 'react-router';
import { useTranslations } from 'use-intl';
import { buttonVariants, EmptyState } from '@/shared/ui';

export function NotFoundPage() {
  const t = useTranslations('errors');

  return (
    <EmptyState
      className="bg-white"
      headingLevel="h2"
      title={t('notFoundTitle')}
      body={t('notFoundBody')}
      action={
        <Link to="/" className={buttonVariants({ variant: 'ghost' })}>
          {t('backToDashboard')}
        </Link>
      }
    />
  );
}
