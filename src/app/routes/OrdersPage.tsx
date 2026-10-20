import { useTranslations } from 'use-intl';
import { OrdersBoard } from '@/features/orders';
import { PageHeader, SampleBadge } from '@/shared/ui';

export function OrdersPage() {
  const t = useTranslations('orders');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} actions={<SampleBadge />} />
      <OrdersBoard />
    </div>
  );
}
