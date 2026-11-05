import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { useToast } from '@/shared/ui';
import { useResendInvitation } from '@/features/settings/api/mutations';
import type { TeamMember } from '@/features/settings/api/schemas';

type MemberActionsProps = { member: TeamMember; onEdit: () => void };

/** "Modifier" for a member, "Renvoyer" for a pending invitation, nothing for the owner. */
export function MemberActions({ member, onEdit }: MemberActionsProps) {
  const t = useTranslations('settings.team.members');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const resend = useResendInvitation();

  if (member.role === 'Owner') return <span aria-hidden="true">—</span>;

  if (member.status === 'Invited') {
    return (
      <button
        type="button"
        className="link text-ui"
        aria-busy={resend.isPending || undefined}
        onClick={() => {
          resend.mutate(member.id, {
            onSuccess: () => {
              toast(t('resent', { email: member.email }));
            },
            onError: (error) => {
              toast(userMessage(error, tErrors));
            },
          });
        }}
      >
        {t('resend')}
        <span className="sr-only"> {member.name}</span>
      </button>
    );
  }

  return (
    <button type="button" className="link text-ui" onClick={onEdit}>
      {t('edit')}
      <span className="sr-only"> {member.name}</span>
    </button>
  );
}
