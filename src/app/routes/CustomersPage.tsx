import { useTranslations } from 'use-intl';
import { CustomersDirectory } from '@/features/customers';
import { PageHeader, SampleBadge } from '@/shared/ui';

export function CustomersPage() {
  const t = useTranslations('customers');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} actions={<SampleBadge />} />
      <CustomersDirectory />
    </div>
  );
}
