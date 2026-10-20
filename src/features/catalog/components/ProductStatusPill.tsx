import { useTranslations } from 'use-intl';
import { StatusPill, type StatusTone } from '@/shared/ui';
import type { ProductStatus } from '../api/schemas';

const tone: Record<ProductStatus, StatusTone> = {
  Active: 'menthe',
  Draft: 'soleil',
  Archived: 'neutral',
};

/** "• En ligne", "• Brouillon", "• Archivé". */
export function ProductStatusPill({ status }: { status: ProductStatus }) {
  const t = useTranslations('products.status');

  return (
    <StatusPill tone={tone[status]}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {t(status)}
    </StatusPill>
  );
}
