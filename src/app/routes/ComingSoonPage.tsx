import { Link } from 'react-router';
import { useTranslations } from 'use-intl';
import { buttonVariants, EmptyState, PageHeader } from '@/shared/ui';
import type { NavKey } from '@/app/layouts/nav/useNavItems';

/** Sections of the navigation whose screens are not designed yet. */
export function ComingSoonPage({ section }: { section: NavKey }) {
  const t = useTranslations('comingSoon');
  const tNav = useTranslations('nav');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={tNav(section)} />
      <EmptyState
        className="bg-white"
        title={t('title')}
        body={t('body')}
        action={
          <Link to="/" className={buttonVariants({ variant: 'ghost' })}>
            {t('back')}
          </Link>
        }
      />
    </div>
  );
}
