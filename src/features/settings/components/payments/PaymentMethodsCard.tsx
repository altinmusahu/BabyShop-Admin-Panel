import { useFieldArray, useWatch } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';
import { ChevronIcon, StatusPill } from '@/shared/ui';
import type { PaymentsSettings } from '@/features/settings/api/schemas';
import type { PaymentsFormInput } from '@/features/settings/schemas/paymentsForm';
import { SwitchField } from '../common/fields';
import { SettingsCard } from '../common/SettingsCard';
import { rowField } from '@/features/settings/lib/rowField';

const Toggle = SwitchField<PaymentsFormInput>;

/**
 * The payment methods in their checkout order. "Monter" / "Descendre" change the order (a
 * keyboard-friendly stand-in for dragging); a method without contract stays off.
 */
export function PaymentMethodsCard({ settings }: { settings: PaymentsSettings }) {
  const t = useTranslations('settings.payments.methods');
  const { fields, move } = useFieldArray<PaymentsFormInput, 'methods'>({ name: 'methods' });
  const configured = (kind: string) =>
    settings.methods.find((method) => method.kind === kind)?.configured ?? false;

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <ol className="flex flex-col divide-y-2 divide-line">
        {fields.map((method, index) => {
          const name = t(`${method.kind}.name`);
          const ready = configured(method.kind);
          return (
            <li key={method.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
              <div className="flex flex-col">
                <MoveButton
                  label={t('moveUp', { name })}
                  disabled={index === 0}
                  onClick={() => {
                    move(index, index - 1);
                  }}
                  up
                />
                <MoveButton
                  label={t('moveDown', { name })}
                  disabled={index === fields.length - 1}
                  onClick={() => {
                    move(index, index + 1);
                  }}
                />
              </div>
              <span
                aria-hidden="true"
                className={cn(
                  'rounded-lg grid h-8 w-24 shrink-0 place-items-center text-small font-extrabold',
                  method.kind === 'Twint'
                    ? 'bg-encre text-white'
                    : 'bg-white text-encre ring-2 ring-line ring-inset',
                )}
              >
                {t(`${method.kind}.badge`)}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="font-bold">{name}</span>
                <span className="text-small text-encre/75">{t(`${method.kind}.description`)}</span>
              </div>
              <MethodStatus ready={ready} index={index} />
              <Toggle
                name={rowField('methods', index, 'enabled')}
                label={name}
                hideLabel
                disabled={!ready}
              />
            </li>
          );
        })}
      </ol>
    </SettingsCard>
  );
}

/** Follows the switch as it moves, not the values the page loaded with. */
function MethodStatus({ ready, index }: { ready: boolean; index: number }) {
  const t = useTranslations('settings.payments.methods');
  const enabled = useWatch<PaymentsFormInput, `methods.${number}.enabled`>({
    name: rowField('methods', index, 'enabled'),
  });
  if (!ready) return <StatusPill tone="soleil">{t('toConfigure')}</StatusPill>;
  return enabled ? (
    <StatusPill tone="menthe">{t('active')}</StatusPill>
  ) : (
    <StatusPill tone="neutral">{t('inactive')}</StatusPill>
  );
}

type MoveButtonProps = { label: string; disabled: boolean; onClick: () => void; up?: boolean };

function MoveButton({ label, disabled, onClick, up = false }: MoveButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-6 cursor-pointer place-items-center rounded-full text-encre/70 hover:bg-tint-ciel hover:text-encre disabled:cursor-default disabled:opacity-30"
    >
      <ChevronIcon direction="down" className={cn('size-4', up && 'rotate-180')} />
    </button>
  );
}
