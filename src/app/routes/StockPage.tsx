import { useTranslations } from 'use-intl';
import { StockBoard } from '@/features/stock';
import { PageHeader } from '@/shared/ui';

export function StockPage() {
  const t = useTranslations('stock.list');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} />
      <StockBoard />
    </div>
  );
}
