import { useTranslations } from 'use-intl';
import { CheckIcon } from '@/shared/ui';
import { teamRoles } from '@/features/settings/api/schemas';
import { rightsByRole, type Right } from '@/features/settings/lib/rights';
import { SettingsCard } from '../common/SettingsCard';

const headClass = 'eyebrow px-2 py-3 text-encre/65';
const cellClass = 'px-2 py-3 text-center align-middle';

/** What each role can see and do. */
export function RolesCard() {
  const t = useTranslations('settings.team.rights');
  const tRoles = useTranslations('settings.roles');

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[44rem] border-collapse">
          <caption className="sr-only">{t('title')}</caption>
          <thead>
            <tr className="border-b-2 border-line">
              <th scope="col" className={`${headClass} text-left`}>
                {t('right')}
              </th>
              {teamRoles.map((role) => (
                <th key={role} scope="col" className={`${headClass} text-center`}>
                  {tRoles(role)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rightsByRole.map((row) => (
              <tr key={row.right} className="border-b-2 border-line">
                <th scope="row" className="px-2 py-3 text-left font-bold">
                  {t(`row.${row.right}`)}
                </th>
                {teamRoles.map((role) => (
                  <td key={role} className={cellClass}>
                    <RightCell right={row.roles[role]} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SettingsCard>
  );
}

function RightCell({ right }: { right: Right }) {
  const t = useTranslations('settings.team.rights');

  if (right === 'yes') {
    return (
      <>
        <CheckIcon className="mx-auto size-5 text-sapin" />
        <span className="sr-only">{t('yes')}</span>
      </>
    );
  }
  if (right === 'no') {
    return (
      <>
        <span aria-hidden="true">—</span>
        <span className="sr-only">{t('no')}</span>
      </>
    );
  }
  return <span className="text-small font-bold">{t(`note.${right.note}`)}</span>;
}
