import { useTranslations } from 'use-intl';
import { StatusPill, type StatusTone } from '@/shared/ui';
import { productStatuses, type ProductStatus } from '../api/schemas';

const tone: Record<ProductStatus, StatusTone> = {
  Active: 'menthe',
  Draft: 'soleil',
  Archived: 'neutral',
};

const isKnown = (status: string): status is ProductStatus =>
  productStatuses.some((known) => known === status);

/** "• En ligne", "• Brouillon", "• Archivé"; another status the API holds is shown as it is. */
export function ProductStatusPill({ status }: { status: string }) {
  const t = useTranslations('products.status');

  return (
    <StatusPill tone={isKnown(status) ? tone[status] : 'neutral'}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {isKnown(status) ? t(status) : status}
    </StatusPill>
  );
}
