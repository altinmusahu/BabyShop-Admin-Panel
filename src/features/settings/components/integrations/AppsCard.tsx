import { Link } from 'react-router';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { cn } from '@/shared/lib/cn';
import { StatusPill, useToast, type StatusTone } from '@/shared/ui';
import { useConnectIntegration } from '@/features/settings/api/mutations';
import type { IntegrationKey, IntegrationsSettings } from '@/features/settings/api/schemas';
import { settingsPath, type SettingsPageKey } from '@/features/settings/lib/sections';
import { SettingsCard } from '../common/SettingsCard';

type App = IntegrationsSettings['apps'][number];

/** Apps whose settings live on another settings page. */
const settingsPageOf: Partial<Record<IntegrationKey, SettingsPageKey>> = {
  Stripe: 'payments',
  LaPoste: 'shipping',
  Bexio: 'vat',
};

const statusTone: Record<App['status'], StatusTone> = {
  Connected: 'menthe',
  ToConnect: 'soleil',
  ToChoose: 'soleil',
  Inactive: 'neutral',
};

/** The services that work with the shop. */
export function AppsCard({ apps }: { apps: App[] }) {
  const t = useTranslations('settings.integrations.apps');

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {apps.map((app) => (
          <li
            key={app.key}
            className={cn(
              'flex flex-col gap-2 rounded-field p-4 ring-2 ring-inset',
              app.key === 'Babyin' ? 'bg-tint-coeur/40 ring-coeur' : 'bg-white ring-line',
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <span
                aria-hidden="true"
                className="rounded-lg grid size-9 place-items-center bg-lilas text-small font-extrabold"
              >
                {t(`${app.key}.mark`)}
              </span>
              <StatusPill tone={app.keyCount === null ? statusTone[app.status] : 'neutral'}>
                {app.keyCount === null
                  ? t(`status.${app.status}`)
                  : t('keys', { count: app.keyCount })}
              </StatusPill>
            </div>
            <span className="font-bold">{t(`${app.key}.name`)}</span>
            <span className="text-small text-encre/75">{t(`${app.key}.description`)}</span>
            <AppAction app={app} />
          </li>
        ))}
      </ul>
    </SettingsCard>
  );
}

function AppAction({ app }: { app: App }) {
  const t = useTranslations('settings.integrations.apps');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const connect = useConnectIntegration();
  const page = settingsPageOf[app.key];
  const name = t(`${app.key}.name`);

  if (page) {
    return (
      <Link to={settingsPath(page)} className="mt-auto link self-start text-ui">
        {app.status === 'Connected' ? t('settings') : t('connect')}
        <span className="sr-only"> {name}</span>
      </Link>
    );
  }
  // Connected apps without a settings page of their own: nothing to do here yet.
  if (app.status === 'Connected') return null;

  return (
    <button
      type="button"
      className="mt-auto link self-start text-ui"
      aria-busy={connect.isPending || undefined}
      onClick={() => {
        connect.mutate(app.key, {
          onSuccess: () => {
            toast(t('connected', { name }));
          },
          onError: (error) => {
            toast(userMessage(error, tErrors));
          },
        });
      }}
    >
      {app.status === 'Inactive' ? t('activate') : t('connect')}
      <span className="sr-only"> {name}</span>
    </button>
  );
}
