import { Link } from 'react-router';
import { useTranslations } from 'use-intl';
import { Logo } from '@/shared/ui';

/** The babyin logo with "ADMIN", linking to the dashboard. */
export function BrandMark() {
  const t = useTranslations('nav');

  return (
    <Link to="/" aria-label={t('home')} className="flex items-center gap-2 self-start rounded-nav">
      <Logo width={140} className="-m-[0.6em]" />
      <span aria-hidden="true" className="pt-1 eyebrow text-encre/70">
        {t('admin')}
      </span>
    </Link>
  );
}
