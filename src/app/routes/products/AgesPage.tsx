import { useTranslations } from 'use-intl';
import { AgesManager } from '@/features/catalog';
import { PageHeader } from '@/shared/ui';

export function AgesPage() {
  const t = useTranslations('products.ages');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} />
      <AgesManager />
    </div>
  );
}
