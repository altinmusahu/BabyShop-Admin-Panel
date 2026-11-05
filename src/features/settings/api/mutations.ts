import { useMutation, useQueryClient } from '@tanstack/react-query';
import { pendingApi } from '@/shared/api/client';
import { queryKeys } from '@/shared/api/keys';
import { write } from '@/shared/api/source';
import type { SettingsSection, TeamRole } from './schemas';

/** PUT /api/admin/settings/{section}: the editable fields of one section. Changes that section. */
export function useSaveSettings(section: SettingsSection) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: Record<string, unknown>) =>
      write(() =>
        pendingApi.PUT('/api/admin/settings/{section}', {
          params: { path: { section } },
          body: values,
        }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.settings(section) }),
  });
}

/** A new logo or site icon, as multipart. Changes the shop section (its image addresses). */
export function useUploadShopAsset(asset: 'logo' | 'icon') {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) =>
      write(() =>
        pendingApi.POST('/api/admin/settings/shop/{asset}', {
          params: { path: { asset } },
          body: { file },
          bodySerializer: ({ file: blob }) => {
            const form = new FormData();
            form.append('file', blob);
            return form;
          },
        }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.settings('shop') }),
  });
}

/**
 * Disconnecting Stripe or connecting La Poste changes their section and the connected apps of
 * "Intégrations & données"; nothing else.
 */
function useConnection(section: SettingsSection, request: () => Promise<void>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: request,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.settings(section) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.settings('integrations') }),
      ]),
  });
}

export const useDisconnectStripe = () =>
  useConnection('payments', () =>
    write(() => pendingApi.POST('/api/admin/settings/payments/stripe/disconnect')),
  );

export const useConnectLaPoste = () =>
  useConnection('shipping', () =>
    write(() => pendingApi.POST('/api/admin/settings/shipping/la-poste/connect')),
  );

/** Turns on an app (newsletter, Google Shopping…). Changes the connected apps only. */
export function useConnectIntegration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (key: string) =>
      write(() =>
        pendingApi.POST('/api/admin/integrations/{key}/connect', { params: { path: { key } } }),
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.settings('integrations') }),
  });
}

/** Members change the team list and add a line to the activity log. */
function useTeamMutation<T>(request: (input: T) => Promise<void>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: request,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.team() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.allActivity() }),
      ]),
  });
}

export const useInviteMember = () =>
  useTeamMutation((body: { email: string; role: TeamRole }) =>
    write(() => pendingApi.POST('/api/admin/team/invitations', { body })),
  );

export const useChangeMemberRole = () =>
  useTeamMutation(({ id, role }: { id: string; role: TeamRole }) =>
    write(() =>
      pendingApi.PUT('/api/admin/team/{id}', { params: { path: { id } }, body: { role } }),
    ),
  );

export const useRemoveMember = () =>
  useTeamMutation((id: string) =>
    write(() => pendingApi.DELETE('/api/admin/team/{id}', { params: { path: { id } } })),
  );

export const useResendInvitation = () =>
  useTeamMutation((id: string) =>
    write(() =>
      pendingApi.POST('/api/admin/team/{id}/invitation', { params: { path: { id } } }),
    ),
  );
