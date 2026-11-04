import { useTranslations } from 'use-intl';
import { PromoCodesManager } from '@/features/promotions';
import { PageHeader } from '@/shared/ui';

export function PromoCodesPage() {
  const t = useTranslations('promoCodes');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} />
      <PromoCodesManager />
    </div>
  );
}
