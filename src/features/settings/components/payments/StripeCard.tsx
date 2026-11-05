import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { buttonVariants, Button, ConfirmDialog, StatusPill, useToast } from '@/shared/ui';
import { useDisconnectStripe } from '@/features/settings/api/mutations';
import type { PaymentsSettings } from '@/features/settings/api/schemas';
import type { PaymentsFormInput } from '@/features/settings/schemas/paymentsForm';
import { SwitchField } from '../common/fields';
import { SettingsCard } from '../common/SettingsCard';

const Toggle = SwitchField<PaymentsFormInput>;

/** The Stripe account behind cards, TWINT and wallets, and the shop-wide test mode. */
export function StripeCard({ stripe }: { stripe: PaymentsSettings['stripe'] }) {
  const t = useTranslations('settings.payments.stripe');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const disconnect = useDisconnectStripe();
  const [confirming, setConfirming] = useState(false);

  return (
    <SettingsCard
      tone={stripe.connected ? 'menthe' : 'white'}
      title={stripe.connected ? t('title', { account: stripe.accountName ?? '' }) : t('titleOff')}
      description={
        stripe.connected ? t('description', { account: stripe.payoutAccount ?? '' }) : t('off')
      }
      aside={
        <StatusPill tone={stripe.connected ? 'menthe' : 'soleil'} className="bg-white">
          {stripe.connected ? t('connected') : t('notConnected')}
        </StatusPill>
      }
    >
      {stripe.connected && (
        <div className="flex flex-wrap gap-3">
          {stripe.dashboardUrl && (
            <a
              href={stripe.dashboardUrl}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              {t('open')}
              <span className="sr-only">{t('newTab')}</span>
            </a>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setConfirming(true);
            }}
          >
            {t('disconnect')}
          </Button>
        </div>
      )}
      <div className="border-t-2 border-encre/10 pt-2">
        <Toggle name="testMode" label={t('testMode')} description={t('testModeHint')} />
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t('confirmTitle')}
        body={t('confirmBody')}
        confirmLabel={t('disconnect')}
        loading={disconnect.isPending}
        onConfirm={() => {
          disconnect.mutate(undefined, {
            onSuccess: () => {
              setConfirming(false);
              toast(t('disconnected'));
            },
            onError: (error) => {
              toast(userMessage(error, tErrors));
            },
          });
        }}
      />
    </SettingsCard>
  );
}
