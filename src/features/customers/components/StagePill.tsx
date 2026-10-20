import { useTranslations } from 'use-intl';
import { toSwissDate } from '@/shared/lib/dates';
import { StatusPill } from '@/shared/ui';
import type { Stage } from '../api/schemas';

/** "Terme 14.02.2027", "Bébé 3 mois" or "Cadeau". */
export function StagePill({ stage }: { stage: Stage }) {
  const t = useTranslations('customers.stage');

  switch (stage.kind) {
    case 'due':
      return <StatusPill tone="coeur">{t('due', { date: toSwissDate(stage.dueDate) })}</StatusPill>;
    case 'baby':
      return <StatusPill tone="ciel">{t('baby', { months: stage.months })}</StatusPill>;
    case 'gift':
      return <StatusPill tone="soleil">{t('gift')}</StatusPill>;
  }
}
