import { useTranslations } from 'use-intl';
import { AllOrders } from '@/features/orders';
import { PageHeader } from '@/shared/ui';

export function OrdersPage() {
  const t = useTranslations('orders');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} />
      <AllOrders />
    </div>
  );
}
