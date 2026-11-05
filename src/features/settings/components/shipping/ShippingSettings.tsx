import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { useLocale, useTranslations } from 'use-intl';
import { ToggleChip } from '@/shared/ui';
import type { ShippingSettings as Settings } from '@/features/settings/api/schemas';
import {
  shippingFormSchema,
  toShippingForm,
  type ShippingFormInput,
  type ShippingFormValues,
} from '@/features/settings/schemas/shippingForm';
import { SettingsCard } from '../common/SettingsCard';
import { SettingsForm } from '../common/SettingsForm';
import { SettingsLoader } from '../common/SettingsLoader';
import { LaPosteCard } from './LaPosteCard';
import { MethodsCard } from './MethodsCard';
import { ReturnsCard } from './ReturnsCard';
import { GiftWrapCard, PreparationCard } from './ShippingCards';

/** Paramètres › Livraison & retours (GET/PUT /api/admin/settings/shipping). */
export function ShippingSettings() {
  return (
    <SettingsLoader section="shipping">
      {(settings) => <ShippingForm settings={settings} />}
    </SettingsLoader>
  );
}

function ShippingForm({ settings }: { settings: Settings }) {
  const form = useForm<ShippingFormInput, unknown, ShippingFormValues>({
    resolver: zodResolver(shippingFormSchema),
    defaultValues: toShippingForm(settings),
  });

  return (
    <SettingsForm section="shipping" form={form}>
      <ZonesCard />
      <MethodsCard />
      <PreparationCard />
      <LaPosteCard laPoste={settings.laPoste} />
      <GiftWrapCard />
      <ReturnsCard />
    </SettingsForm>
  );
}

/** Switzerland is the home market: always delivered. */
const HOME_COUNTRY = 'CH';

/** The countries the shop delivers to; names in the interface language. */
function ZonesCard() {
  const t = useTranslations('settings.shipping.zones');
  const locale = useLocale();
  const { fields, update } = useFieldArray<ShippingFormInput, 'countries'>({ name: 'countries' });
  const names = useMemo(() => new Intl.DisplayNames([locale], { type: 'region' }), [locale]);

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <div role="group" aria-label={t('title')} className="flex flex-wrap gap-2">
        {fields.map((country, index) => (
          <ToggleChip
            key={country.id}
            pressed={country.enabled}
            aria-disabled={country.code === HOME_COUNTRY || undefined}
            onClick={() => {
              if (country.code === HOME_COUNTRY) return;
              update(index, { code: country.code, enabled: !country.enabled });
            }}
          >
            {names.of(country.code) ?? country.code}
          </ToggleChip>
        ))}
      </div>
      <p className="text-small text-encre/75">{t('abroad')}</p>
    </SettingsCard>
  );
}
