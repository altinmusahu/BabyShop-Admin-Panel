import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ErrorNotice, Skeleton } from '@/shared/ui';
import { settingsQueries } from '@/features/settings/api/queries';
import type { SectionSettings, SettingsSection } from '@/features/settings/api/schemas';
import { pageOfSection } from '@/features/settings/lib/sections';
import { SettingsShell } from './SettingsShell';

type SettingsLoaderProps<S extends SettingsSection> = {
  section: S;
  /** The page's form, mounted once the values are there (they become its starting values). */
  children: (settings: SectionSettings<S>) => ReactNode;
};

/** Loads one settings section, with placeholders and a retry while it is not there. */
export function SettingsLoader<S extends SettingsSection>({
  section,
  children,
}: SettingsLoaderProps<S>) {
  const query = useQuery(settingsQueries.section(section));

  if (query.isSuccess) return children(query.data);

  return (
    <SettingsShell page={pageOfSection[section]}>
      {query.isError ? (
        <ErrorNotice error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <>
          <Skeleton className="h-40 rounded-card" />
          <Skeleton className="h-72 rounded-card" />
          <Skeleton className="h-56 rounded-card" />
        </>
      )}
    </SettingsShell>
  );
}
