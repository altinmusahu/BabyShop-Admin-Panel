import { useTranslations } from 'use-intl';
import { ReturnsBoard } from '@/features/returns';
import { PageHeader } from '@/shared/ui';

export function ReturnsPage() {
  const t = useTranslations('returns');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('title')} />
      <ReturnsBoard />
    </div>
  );
}
