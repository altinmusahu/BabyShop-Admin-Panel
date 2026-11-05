import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { formatRelativeDay } from '@/shared/lib/dates';
import { cn } from '@/shared/lib/cn';
import { ErrorNotice, Skeleton, StatusPill } from '@/shared/ui';
import { settingsQueries } from '@/features/settings/api/queries';
import type { TeamMember } from '@/features/settings/api/schemas';
import { SettingsCard } from '../common/SettingsCard';
import { MemberActions } from './MemberActions';
import { MemberDialog } from './MemberDialog';

const AVATAR_TINTS = ['bg-soleil', 'bg-menthe', 'bg-ciel', 'bg-peche'];
const headClass = 'eyebrow px-2 py-3 text-left text-encre/65';
const cellClass = 'px-2 py-3 align-middle';

/** Everyone with access to the back office: role, two-factor, last sign-in. */
export function MembersCard() {
  const t = useTranslations('settings.team.members');
  const tRoles = useTranslations('settings.rolesLong');
  const locale = useLocale();
  const team = useQuery(settingsQueries.team());
  const [editing, setEditing] = useState<TeamMember | null>(null);

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      {team.isPending ? (
        <Skeleton className="h-48" />
      ) : team.isError ? (
        <ErrorNotice error={team.error} onRetry={() => void team.refetch()} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] border-collapse">
            <caption className="sr-only">{t('title')}</caption>
            <thead>
              <tr className="border-b-2 border-line">
                <th scope="col" className={headClass}>
                  {t('person')}
                </th>
                <th scope="col" className={headClass}>
                  {t('role')}
                </th>
                <th scope="col" className={headClass}>
                  {t('twoFactor')}
                </th>
                <th scope="col" className={headClass}>
                  {t('lastSignIn')}
                </th>
                <th scope="col" className={headClass}>
                  <span className="sr-only">{t('actions')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {team.data.map((member, index) => (
                <tr key={member.id} className="border-b-2 border-line">
                  <th scope="row" className={`${cellClass} text-left font-bold`}>
                    <span className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'grid size-8 shrink-0 place-items-center rounded-full text-small font-extrabold',
                          AVATAR_TINTS[index % AVATAR_TINTS.length],
                        )}
                      >
                        {member.name.replace(/^\[/, '').charAt(0).toLocaleUpperCase()}
                      </span>
                      {member.name}
                    </span>
                  </th>
                  <td className={`${cellClass} font-semibold`}>{tRoles(member.role)}</td>
                  <td className={cellClass}>
                    {member.status === 'Invited' ? (
                      <StatusPill tone="neutral">{t('invited')}</StatusPill>
                    ) : member.twoFactorEnabled ? (
                      <StatusPill tone="menthe">{t('twoFactorOn')}</StatusPill>
                    ) : (
                      <StatusPill tone="soleil">{t('twoFactorOff')}</StatusPill>
                    )}
                  </td>
                  <td className={`${cellClass} font-semibold`}>
                    {member.lastSignInAt ? formatRelativeDay(member.lastSignInAt, locale) : '—'}
                  </td>
                  <td className={`${cellClass} text-right`}>
                    <MemberActions
                      member={member}
                      onEdit={() => {
                        setEditing(member);
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && (
        <MemberDialog
          member={editing}
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
        />
      )}
    </SettingsCard>
  );
}
