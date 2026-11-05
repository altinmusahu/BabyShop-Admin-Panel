import { useBlocker } from 'react-router';
import { useTranslations } from 'use-intl';
import { ConfirmDialog } from '@/shared/ui';

/** Asks before leaving a page with unsaved changes for another page of the back office. */
export function LeaveGuard({ when }: { when: boolean }) {
  const t = useTranslations('settings');
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      when && currentLocation.pathname !== nextLocation.pathname,
  );

  return (
    <ConfirmDialog
      open={blocker.state === 'blocked'}
      onOpenChange={(open) => {
        if (!open && blocker.state === 'blocked') blocker.reset();
      }}
      title={t('leave.title')}
      body={t('leave.body')}
      confirmLabel={t('leave.confirm')}
      onConfirm={() => {
        if (blocker.state === 'blocked') blocker.proceed();
      }}
    />
  );
}
