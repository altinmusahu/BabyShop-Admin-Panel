import { useTranslations } from 'use-intl';
import { NewProductForm } from '@/features/catalog';
import { Breadcrumbs, PageHeader } from '@/shared/ui';

export function NewProductPage() {
  const t = useTranslations('products');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('create.title')}
        eyebrow={
          <Breadcrumbs
            items={[{ label: t('title'), href: '/produits' }, { label: t('create.title') }]}
          />
        }
      />
      <NewProductForm />
    </div>
  );
}
