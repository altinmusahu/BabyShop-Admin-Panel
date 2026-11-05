import { queryOptions } from '@tanstack/react-query';
import type { z } from 'zod';
import { pendingApi } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { read } from '@/shared/api/source';
import {
  activitySchema,
  sectionSchemas,
  teamSchema,
  type SectionSettings,
  type SettingsSection,
} from './schemas';

export const ACTIVITY_PREVIEW = 4;

export const settingsQueries = {
  /** GET /api/admin/settings/{section} (Admin). */
  section: <S extends SettingsSection>(section: S) =>
    queryOptions({
      queryKey: queryKeys.settings(section),
      queryFn: ({ signal }) =>
        // Indexing the map with a generic key loses the pairing; this restores it.
        read(sectionSchemas[section] as unknown as z.ZodType<SectionSettings<S>>, () =>
          pendingApi.GET('/api/admin/settings/{section}', {
            params: { path: { section } },
            signal,
          }),
        ),
    }),

  team: () =>
    queryOptions({
      queryKey: queryKeys.team(),
      queryFn: ({ signal }) =>
        read(teamSchema, () => pendingApi.GET('/api/admin/team', { signal })),
    }),

  /** The latest entries of the activity log, for "Équipe & sécurité". */
  activity: (limit = ACTIVITY_PREVIEW) =>
    queryOptions({
      queryKey: queryKeys.activity(limit),
      queryFn: ({ signal }) =>
        read(activitySchema, () =>
          pendingApi.GET('/api/admin/activity', { params: { query: { limit } }, signal }),
        ),
    }),
};
