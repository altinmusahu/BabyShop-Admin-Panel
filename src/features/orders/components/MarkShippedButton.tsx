import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, useToast } from '@/shared/ui';
import { useMarkShipped } from '../api/mutations';

/** Moves the order to "Expédiées"; the preview then follows the next order to prepare. */
export function MarkShippedButton({ orderId, label }: { orderId: string; label: string }) {
  const t = useTranslations('orders.preview');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const markShipped = useMarkShipped();

  return (
    <Button
      className="w-full"
      loading={markShipped.isPending}
      onClick={() => {
        markShipped.mutate(orderId, {
          onSuccess: () => {
            toast(t('shipped', { order: label }));
          },
          onError: (error) => {
            toast(userMessage(error, tErrors));
          },
        });
      }}
    >
      {t('markShipped')}
    </Button>
  );
}
