import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, StatusPill, useToast } from '@/shared/ui';
import { useConnectLaPoste } from '@/features/settings/api/mutations';
import { labelFormats, type ShippingSettings } from '@/features/settings/api/schemas';
import type { ShippingFormInput } from '@/features/settings/schemas/shippingForm';
import { SelectField, SwitchField, TextField } from '../common/fields';
import { FieldGrid, SettingsCard } from '../common/SettingsCard';

const Text = TextField<ShippingFormInput>;
const Select = SelectField<ShippingFormInput>;
const Toggle = SwitchField<ShippingFormInput>;

/** The La Poste business account: labels and tracking created automatically. */
export function LaPosteCard({ laPoste }: { laPoste: ShippingSettings['laPoste'] }) {
  const t = useTranslations('settings.shipping.laPoste');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const connect = useConnectLaPoste();

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col items-start gap-1">
          <StatusPill tone={laPoste.connected ? 'menthe' : 'soleil'}>
            {laPoste.connected ? t('connected') : t('toConnect')}
          </StatusPill>
          <span className="font-bold">{t('account')}</span>
          <span className="text-small text-encre/75">
            {t('license', { number: laPoste.licenseNumber ?? t('noLicense') })}
          </span>
        </div>
        {!laPoste.connected && (
          <Button
            loading={connect.isPending}
            onClick={() => {
              connect.mutate(undefined, {
                onSuccess: () => {
                  toast(t('connectedToast'));
                },
                onError: (error) => {
                  toast(userMessage(error, tErrors));
                },
              });
            }}
          >
            {t('connect')}
          </Button>
        )}
      </div>
      <FieldGrid>
        <Select
          name="labelFormat"
          label={t('labelFormat')}
          options={labelFormats.map((format) => ({ value: format, label: t(`format.${format}`) }))}
        />
        <Text
          name="defaultParcelWeightKg"
          label={t('weight')}
          inputMode="decimal"
          unit={{ text: 'kg', position: 'end' }}
        />
      </FieldGrid>
      <Toggle name="sendTrackingNumber" label={t('tracking')} description={t('trackingHint')} />
    </SettingsCard>
  );
}
