import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { formatRelativeDay, formatTime } from '@/shared/lib/dates';
import { ErrorNotice, Skeleton } from '@/shared/ui';
import { settingsQueries } from '@/features/settings/api/queries';
import { SettingsCard } from '../common/SettingsCard';

/** The latest entries of the activity log; "Tout voir" opens the journal. */
export function ActivityCard() {
  const t = useTranslations('settings.team.activity');
  const locale = useLocale();
  const activity = useQuery(settingsQueries.activity());

  return (
    <SettingsCard
      title={t('title')}
      aside={
        <Link to="/journal" className="link text-ui">
          {t('all')}
        </Link>
      }
    >
      {activity.isPending ? (
        <Skeleton className="h-32" />
      ) : activity.isError ? (
        <ErrorNotice error={activity.error} onRetry={() => void activity.refetch()} />
      ) : activity.data.length === 0 ? (
        <p className="text-ui text-encre/75">{t('empty')}</p>
      ) : (
        <ul className="flex flex-col divide-y-2 divide-line">
          {activity.data.map((entry) => (
            <li key={entry.id} className="flex flex-wrap gap-x-6 gap-y-1 py-3">
              <time
                dateTime={entry.at}
                className="w-36 shrink-0 text-small font-bold text-encre/75"
              >
                {formatRelativeDay(entry.at, locale)} {formatTime(entry.at, locale)}
              </time>
              <span className="font-semibold">{entry.text}</span>
            </li>
          ))}
        </ul>
      )}
    </SettingsCard>
  );
}
