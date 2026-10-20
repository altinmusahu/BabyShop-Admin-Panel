import { useTranslations } from 'use-intl';
import { ProductsList } from '@/features/catalog';
import { PageHeader, SampleBadge } from '@/shared/ui';

export function ProductsPage() {
  const t = useTranslations('products');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} actions={<SampleBadge />} />
      <ProductsList />
    </div>
  );
}
