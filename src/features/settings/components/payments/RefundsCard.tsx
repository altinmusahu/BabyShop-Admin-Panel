import { useTranslations } from 'use-intl';
import type { PaymentsFormInput } from '@/features/settings/schemas/paymentsForm';
import { SwitchField, TextField } from '../common/fields';
import { FieldGrid, Rows, SettingsCard } from '../common/SettingsCard';

const Text = TextField<PaymentsFormInput>;
const Toggle = SwitchField<PaymentsFormInput>;

/** What happens when a return reaches the warehouse. */
export function RefundsCard() {
  const t = useTranslations('settings.payments.refunds');

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <Rows>
        <Toggle name="refundOnReceipt" label={t('onReceipt')} description={t('onReceiptHint')} />
        <Toggle name="offerVoucher" label={t('voucher')} description={t('voucherHint')} />
      </Rows>
      <FieldGrid>
        <Text
          name="manualReviewAbove"
          label={t('manualReviewAbove')}
          hint={t('manualReviewAboveHint')}
          inputMode="decimal"
          unit={{ text: 'CHF', position: 'start' }}
        />
        <Text
          name="refundDelayDays"
          label={t('delay')}
          inputMode="numeric"
          unit={{ text: t('workingDays'), position: 'end' }}
        />
      </FieldGrid>
    </SettingsCard>
  );
}
