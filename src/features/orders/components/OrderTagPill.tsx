import { useTranslations } from 'use-intl';
import { StatusPill } from '@/shared/ui';
import type { OrderTag } from '../api/schemas';

/** "Cadeau" next to a gift order, "Liste" next to a birth list purchase. */
export function OrderTagPill({ tag }: { tag: OrderTag }) {
  const t = useTranslations('orders.tags');
  return <StatusPill tone={tag === 'Gift' ? 'coeur' : 'menthe'}>{t(tag)}</StatusPill>;
}
