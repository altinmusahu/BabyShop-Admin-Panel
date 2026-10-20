import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, useToast } from '@/shared/ui';
import { usePrintDocuments } from '../api/mutations';

/** "2 sélectionnées · Imprimer les étiquettes La Poste · Bons de livraison". */
export function BulkActions({ orderIds }: { orderIds: string[] }) {
  const t = useTranslations('orders.bulk');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const labels = usePrintDocuments('labels');
  const deliveryNotes = usePrintDocuments('delivery-notes');
  const count = orderIds.length;

  const print = (mutation: typeof labels, done: string) => {
    mutation.mutate(orderIds, {
      onSuccess: () => {
        toast(done);
      },
      onError: (error) => {
        toast(userMessage(error, tErrors));
      },
    });
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-2">
      <p aria-live="polite" className="text-body">
        {t('selected', { count })}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button
          size="sm"
          disabled={count === 0}
          loading={labels.isPending}
          onClick={() => {
            print(labels, t('labelsReady', { count }));
          }}
          className="min-h-11 px-6"
        >
          {t('printLabels')}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={count === 0}
          loading={deliveryNotes.isPending}
          onClick={() => {
            print(deliveryNotes, t('deliveryNotesReady', { count }));
          }}
          className="min-h-11 px-6"
        >
          {t('deliveryNotes')}
        </Button>
      </div>
    </div>
  );
}
