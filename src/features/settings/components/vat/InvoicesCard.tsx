import { useTranslations } from 'use-intl';
import type { VatSettings } from '@/features/settings/api/schemas';
import type { VatFormInput } from '@/features/settings/schemas/vatForm';
import { SwitchField, TextField } from '../common/fields';
import { FieldGrid, SettingsCard } from '../common/SettingsCard';

const Text = TextField<VatFormInput>;
const Toggle = SwitchField<VatFormInput>;

/** Invoice numbering and footer, the sample PDF, the Swiss QR-bill. */
export function InvoicesCard({ settings }: { settings: VatSettings }) {
  const t = useTranslations('settings.vat.invoices');

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <FieldGrid>
        <Text
          name="invoiceNumberFormat"
          label={t('numbering')}
          hint={t('next', { number: settings.nextInvoiceNumber })}
          spellCheck={false}
        />
        <Text name="invoiceFooter" label={t('footer')} />
      </FieldGrid>
      <div className="flex flex-wrap items-center gap-5">
        <InvoicePreview />
        <div className="flex flex-col gap-2">
          {settings.invoiceSampleUrl && (
            <a
              href={settings.invoiceSampleUrl}
              target="_blank"
              rel="noreferrer"
              className="link self-start text-ui"
            >
              {t('sample')}
            </a>
          )}
          <p className="max-w-sm text-small text-encre/75">{t('automatic')}</p>
        </div>
      </div>
      <div className="border-t-2 border-line pt-2">
        <Toggle name="qrInvoice" label={t('qr')} description={t('qrHint')} />
      </div>
      <Text
        name="qrIban"
        label={t('qrIban')}
        placeholder={t('qrIbanPlaceholder')}
        spellCheck={false}
        autoComplete="off"
      />
    </SettingsCard>
  );
}

/** A small drawing of an invoice: logo, lines, total. Decorative. */
function InvoicePreview() {
  return (
    <div
      aria-hidden="true"
      className="flex h-40 w-28 flex-col gap-2 rounded-field bg-white p-3 ring-2 ring-line ring-inset"
    >
      <img src="/brand/logo.png" alt="" className="w-16" />
      <span className="h-1.5 w-16 rounded-full bg-line" />
      <span className="h-1.5 w-10 rounded-full bg-line" />
      <span className="mt-auto h-1.5 w-full rounded-full bg-line" />
      <span className="h-1.5 w-full rounded-full bg-line" />
      <span className="h-1.5 w-10 self-end rounded-full bg-deep" />
    </div>
  );
}
