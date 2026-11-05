import { useTranslations } from 'use-intl';
import { toSwissDate } from '@/shared/lib/dates';
import { StatusPill } from '@/shared/ui';
import type { VatSettings } from '@/features/settings/api/schemas';
import type { VatFormInput } from '@/features/settings/schemas/vatForm';
import { CellField } from '../common/CellField';
import { SettingsCard } from '../common/SettingsCard';

const Cell = CellField<VatFormInput>;

const headClass = 'eyebrow px-2 py-3 text-left text-encre/65';
const cellClass = 'px-2 py-3 align-middle';

/** VAT rates by category: each product inherits its category's rate. */
export function RatesCard({ settings }: { settings: VatSettings }) {
  const t = useTranslations('settings.vat.rates');
  const rows = [
    { key: 'normal', name: 'normalRate', categories: settings.normalCategories },
    { key: 'reduced', name: 'reducedRate', categories: settings.reducedCategories },
  ] as const;

  return (
    <SettingsCard
      title={t('title')}
      description={t('description', { date: toSwissDate(settings.ratesSince) })}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] border-collapse">
          <caption className="sr-only">{t('title')}</caption>
          <thead>
            <tr className="border-b-2 border-line">
              <th scope="col" className={headClass}>
                {t('rate')}
              </th>
              <th scope="col" className={headClass}>
                {t('value')}
              </th>
              <th scope="col" className={headClass}>
                {t('categories')}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-b-2 border-line">
                <th scope="row" className={`${cellClass} text-left font-bold`}>
                  {t(row.key)}
                </th>
                <td className={cellClass}>
                  <Cell
                    name={row.name}
                    label={t('valueOf', { rate: t(row.key) })}
                    unit="%"
                    inputMode="decimal"
                  />
                </td>
                <td className={`${cellClass} font-semibold`}>{row.categories.join(', ')}</td>
              </tr>
            ))}
            <tr className="border-b-2 border-line">
              <th scope="row" className={`${cellClass} text-left font-bold`}>
                {t('shipping')}
              </th>
              <td className={cellClass}>
                <StatusPill tone="soleil">{t('byBasket')}</StatusPill>
              </td>
              <td className={`${cellClass} font-semibold`}>{t('shippingRule')}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="rounded-field bg-tint-soleil px-4 py-3 text-small font-bold text-ambre">
        {t('notice')}
      </p>
    </SettingsCard>
  );
}
