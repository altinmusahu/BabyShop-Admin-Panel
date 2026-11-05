import { useFieldArray } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { PlusIcon } from '@/shared/ui';
import {
  newShippingMethod,
  type ShippingFormInput,
} from '@/features/settings/schemas/shippingForm';
import { SwitchField } from '../common/fields';
import { SettingsCard } from '../common/SettingsCard';
import { CellField } from '../common/CellField';
import { rowField } from '@/features/settings/lib/rowField';

const Toggle = SwitchField<ShippingFormInput>;
const Cell = CellField<ShippingFormInput>;
const headClass = 'eyebrow px-2 py-3 text-left text-encre/65';
const cellClass = 'px-2 py-2 align-middle';

/** Delivery methods with their announced delay, price and free-shipping threshold (VAT incl.). */
export function MethodsCard() {
  const t = useTranslations('settings.shipping.methods');
  // `key`, not `id`: methods already have an `id` from the API.
  const { fields, append, remove } = useFieldArray<ShippingFormInput, 'methods', 'key'>({
    name: 'methods',
    keyName: 'key',
  });

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[44rem] border-collapse">
          <caption className="sr-only">{t('title')}</caption>
          <thead>
            <tr className="border-b-2 border-line">
              <th scope="col" className={headClass}>
                {t('active')}
              </th>
              <th scope="col" className={headClass}>
                {t('method')}
              </th>
              <th scope="col" className={headClass}>
                {t('delay')}
              </th>
              <th scope="col" className={headClass}>
                {t('price')}
              </th>
              <th scope="col" className={headClass}>
                {t('freeFrom')}
              </th>
            </tr>
          </thead>
          <tbody>
            {fields.map((method, index) => {
              const isNew = method.id === '';
              const label = method.name || t('newMethod');
              return (
                <tr key={method.key} className="border-b-2 border-line">
                  <td className={cellClass}>
                    <Toggle name={rowField('methods', index, 'enabled')} label={label} hideLabel />
                  </td>
                  <td className={`${cellClass} font-bold`}>
                    {isNew ? (
                      <Cell name={rowField('methods', index, 'name')} label={t('methodName')} />
                    ) : (
                      method.name
                    )}
                  </td>
                  <td className={`${cellClass} font-semibold`}>
                    {isNew ? (
                      <Cell
                        name={rowField('methods', index, 'delay')}
                        label={t('delayOf', { name: label })}
                      />
                    ) : (
                      method.delay
                    )}
                  </td>
                  <td className={cellClass}>
                    <Cell
                      name={rowField('methods', index, 'price')}
                      label={t('priceOf', { name: label })}
                      inputMode="decimal"
                    />
                  </td>
                  <td className={cellClass}>
                    <div className="flex items-center gap-2">
                      <Cell
                        name={rowField('methods', index, 'freeFrom')}
                        label={t('freeFromOf', { name: label })}
                        placeholder="—"
                        inputMode="decimal"
                      />
                      {isNew && (
                        <button
                          type="button"
                          className="link text-small"
                          onClick={() => {
                            remove(index);
                          }}
                        >
                          {t('remove')}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <button
        type="button"
        className="flex link items-center gap-1 self-start text-ui"
        onClick={() => {
          append(newShippingMethod, { shouldFocus: true });
        }}
      >
        <PlusIcon className="size-4" />
        {t('add')}
      </button>
    </SettingsCard>
  );
}
