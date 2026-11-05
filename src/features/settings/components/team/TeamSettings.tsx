import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button, PlusIcon } from '@/shared/ui';
import { SettingsShell } from '../common/SettingsShell';
import { ActivityCard } from './ActivityCard';
import { InviteDialog } from './InviteDialog';
import { MembersCard } from './MembersCard';
import { RolesCard } from './RolesCard';
import { SecurityCard } from './SecurityCard';

/**
 * Paramètres › Équipe & sécurité: members (GET /api/admin/team), rights, security settings
 * (/api/admin/settings/security, saved on their own) and the latest activity.
 */
export function TeamSettings() {
  const t = useTranslations('settings.team');
  const [inviting, setInviting] = useState(false);

  return (
    <SettingsShell
      page="team"
      actions={
        <Button
          onClick={() => {
            setInviting(true);
          }}
        >
          <PlusIcon />
          {t('invite.open')}
        </Button>
      }
    >
      {/* Mounted while open, so each invitation starts from an empty form. */}
      {inviting && <InviteDialog open={inviting} onOpenChange={setInviting} />}
      <MembersCard />
      <RolesCard />
      <SecurityCard />
      <ActivityCard />
    </SettingsShell>
  );
}
