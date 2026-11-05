import { useTranslations } from 'use-intl';
import type { ShopFormInput } from '@/features/settings/schemas/shopForm';
import { TextField } from '../common/fields';
import { SettingsCard } from '../common/SettingsCard';

const Text = TextField<ShopFormInput>;

/** Shown in the footer, the contact page and the e-mails. */
export function SupportCard() {
  const t = useTranslations('settings.shop.support');

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <div className="grid gap-5 sm:grid-cols-3">
        <Text
          name="support.email"
          label={t('email')}
          placeholder={t('emailPlaceholder')}
          type="email"
          autoComplete="email"
        />
        <Text
          name="support.phone"
          label={t('phone')}
          placeholder={t('phonePlaceholder')}
          type="tel"
          autoComplete="tel"
        />
        <Text
          name="support.whatsapp"
          label={t('whatsapp')}
          placeholder={t('optional')}
          type="tel"
        />
      </div>
      <Text name="support.hours" label={t('hours')} />
    </SettingsCard>
  );
}
