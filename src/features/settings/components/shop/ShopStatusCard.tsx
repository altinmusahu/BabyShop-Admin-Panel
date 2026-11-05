import { useTranslations } from 'use-intl';
import { shopStatuses } from '@/features/settings/api/schemas';
import type { ShopFormInput } from '@/features/settings/schemas/shopForm';
import { RadioField } from '../common/fields';
import { SettingsCard } from '../common/SettingsCard';

const Radio = RadioField<ShopFormInput>;

/** Open, coming soon (waiting page) or maintenance (staff only). */
export function ShopStatusCard() {
  const t = useTranslations('settings.shop.status');

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <Radio
        name="status"
        label={t('title')}
        options={shopStatuses.map((status) => ({
          value: status,
          label: t(`${status}.label`),
          description: t(`${status}.description`),
        }))}
      />
    </SettingsCard>
  );
}
