import { useTranslations } from 'use-intl';
import { StatusPill } from '@/shared/ui';
import type { ReturnStatus } from '../api/schemas';
import { returnStatusTone } from '../lib/returnStatus';

export function ReturnStatusPill({ status }: { status: ReturnStatus }) {
  const t = useTranslations('returns.status');
  return <StatusPill tone={returnStatusTone[status]}>{t(status)}</StatusPill>;
}
