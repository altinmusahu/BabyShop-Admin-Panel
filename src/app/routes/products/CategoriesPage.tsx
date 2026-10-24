import { useTranslations } from 'use-intl';
import { CategoriesManager } from '@/features/catalog';
import { PageHeader } from '@/shared/ui';

export function CategoriesPage() {
  const t = useTranslations('products.categories');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} />
      <CategoriesManager />
    </div>
  );
}
