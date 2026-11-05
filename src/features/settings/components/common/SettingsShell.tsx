import type { ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { Breadcrumbs, PageHeader } from '@/shared/ui';
import type { SettingsPageKey } from '@/features/settings/lib/sections';
import { SettingsNav } from './SettingsNav';

type SettingsShellProps = {
  page: SettingsPageKey;
  /** Right of the title: unsaved changes, "Annuler", "Enregistrer". */
  actions?: ReactNode;
  children: ReactNode;
};

/** A settings page: breadcrumbs and title, the sections on the left, the page's cards. */
export function SettingsShell({ page, actions, children }: SettingsShellProps) {
  const t = useTranslations('settings');
  const label = t(`nav.${page}.label`);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t(`${page}.title`)}
        eyebrow={<Breadcrumbs items={[{ label: t('title'), href: '/parametres' }, { label }]} />}
        actions={actions}
      />
      <div className="grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <SettingsNav />
        <div className="flex min-w-0 flex-col gap-6">{children}</div>
      </div>
    </div>
  );
}
