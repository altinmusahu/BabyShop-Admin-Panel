import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { ShopSettings as Settings } from '@/features/settings/api/schemas';
import {
  shopFormSchema,
  toShopForm,
  type ShopFormInput,
  type ShopFormValues,
} from '@/features/settings/schemas/shopForm';
import { SettingsForm } from '../common/SettingsForm';
import { SettingsLoader } from '../common/SettingsLoader';
import { CompanyCard } from './CompanyCard';
import { IdentityCard } from './IdentityCard';
import { LanguagesCard } from './LanguagesCard';
import { ShopStatusCard } from './ShopStatusCard';
import { SupportCard } from './SupportCard';

/** Paramètres › Boutique (GET/PUT /api/admin/settings/shop). */
export function ShopSettings() {
  return (
    <SettingsLoader section="shop">{(settings) => <ShopForm settings={settings} />}</SettingsLoader>
  );
}

function ShopForm({ settings }: { settings: Settings }) {
  const form = useForm<ShopFormInput, unknown, ShopFormValues>({
    resolver: zodResolver(shopFormSchema),
    defaultValues: toShopForm(settings),
  });

  return (
    <SettingsForm section="shop" form={form}>
      <ShopStatusCard />
      <IdentityCard settings={settings} />
      <CompanyCard />
      <SupportCard />
      <LanguagesCard />
    </SettingsForm>
  );
}
