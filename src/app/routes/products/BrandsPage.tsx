import { useTranslations } from 'use-intl';
import { BrandsManager } from '@/features/catalog';
import { PageHeader } from '@/shared/ui';

export function BrandsPage() {
  const t = useTranslations('products.brands');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} />
      <BrandsManager />
    </div>
  );
}
