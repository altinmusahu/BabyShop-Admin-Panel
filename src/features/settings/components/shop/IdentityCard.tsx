import { useTranslations } from 'use-intl';
import type { ShopSettings } from '@/features/settings/api/schemas';
import type { ShopFormInput } from '@/features/settings/schemas/shopForm';
import { TextField } from '../common/fields';
import { FieldGrid, SettingsCard } from '../common/SettingsCard';
import { AssetUpload } from './AssetUpload';

const Text = TextField<ShopFormInput>;

/** Logo, name and colours used on the shop, in the e-mails and on the invoices. */
export function IdentityCard({ settings }: { settings: ShopSettings }) {
  const t = useTranslations('settings.shop.identity');
  const colors = [
    { key: 'button', value: settings.colors.button },
    { key: 'heart', value: settings.colors.heart },
    { key: 'sun', value: settings.colors.sun },
  ] as const;

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <div className="flex flex-wrap items-center gap-4">
        <div className="grid h-20 w-36 place-items-center rounded-field bg-white p-3 ring-2 ring-line ring-inset">
          {settings.logoUrl && (
            <img src={settings.logoUrl} alt={t('logoAlt')} className="max-h-full max-w-full" />
          )}
        </div>
        <div className="grid size-20 place-items-center rounded-field bg-white p-3 ring-2 ring-line ring-inset">
          {settings.iconUrl && (
            <img src={settings.iconUrl} alt={t('iconAlt')} className="max-h-full max-w-full" />
          )}
        </div>
        <div className="flex flex-col gap-2">
          <AssetUpload asset="logo" label={t('changeLogo')} accept="image/svg+xml,image/png" />
          <AssetUpload asset="icon" label={t('changeIcon')} accept="image/png,image/svg+xml" />
        </div>
      </div>
      <FieldGrid>
        <Text name="name" label={t('name')} />
        <div className="flex flex-col gap-1.5">
          <Text name="domain" label={t('domain')} spellCheck={false} />
          {settings.sslActive && (
            <p className="flex items-center gap-1.5 px-1 text-small font-bold text-sapin">
              <span aria-hidden="true" className="size-2 rounded-full bg-sapin" />
              {t('sslActive')}
            </p>
          )}
        </div>
      </FieldGrid>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <span className="text-ui font-bold">{t('colors')}</span>
        {colors.map((color) => (
          <span key={color.key} className="flex items-center gap-2 text-small font-bold">
            <span
              aria-hidden="true"
              className="rounded-lg size-7 ring-2 ring-line"
              style={{ backgroundColor: color.value }}
            />
            {t(`color.${color.key}`, { value: color.value })}
          </span>
        ))}
      </div>
    </SettingsCard>
  );
}
