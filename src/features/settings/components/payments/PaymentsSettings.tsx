import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import type { PaymentsSettings as Settings } from '@/features/settings/api/schemas';
import {
  paymentsFormSchema,
  toPaymentsForm,
  type PaymentsFormInput,
  type PaymentsFormValues,
} from '@/features/settings/schemas/paymentsForm';
import { RadioField, SwitchField } from '../common/fields';
import { SettingsCard } from '../common/SettingsCard';
import { SettingsForm } from '../common/SettingsForm';
import { SettingsLoader } from '../common/SettingsLoader';
import { PaymentMethodsCard } from './PaymentMethodsCard';
import { RefundsCard } from './RefundsCard';

const Radio = RadioField<PaymentsFormInput>;
const Toggle = SwitchField<PaymentsFormInput>;

/** Paramètres › Paiements (GET/PUT /api/admin/settings/payments). */
export function PaymentsSettings() {
  return (
    <SettingsLoader section="payments">
      {(settings) => <PaymentsForm settings={settings} />}
    </SettingsLoader>
  );
}

function PaymentsForm({ settings }: { settings: Settings }) {
  const form = useForm<PaymentsFormInput, unknown, PaymentsFormValues>({
    resolver: zodResolver(paymentsFormSchema),
    defaultValues: toPaymentsForm(settings),
  });

  return (
    <SettingsForm section="payments" form={form}>
      <PaymentMethodsCard settings={settings} />
      <RefundsCard />
    </SettingsForm>
  );
}