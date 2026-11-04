import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { formatDate } from '@/shared/lib/dates';
import { formatChf } from '@/shared/lib/money';
import { Dialog, DialogContent, ErrorNotice, Skeleton } from '@/shared/ui';
import { returnQueries } from '../api/queries';
import { nextStatuses } from '../lib/returnStatus';
import { ReturnItems } from './ReturnItems';
import { ReturnStatusForm } from './ReturnStatusForm';
import { ReturnStatusPill } from './ReturnStatusPill';

type ReturnDialogProps = { returnId: string; open: boolean; onOpenChange: (open: boolean) => void };

/** One return: who, what and why, what the team decided, and the next step. */
export function ReturnDialog({ returnId, open, onOpenChange }: ReturnDialogProps) {
  const t = useTranslations('returns');
  const locale = useLocale();
  const detail = useQuery(returnQueries.detail(returnId));
  const order = useQuery({
    ...returnQueries.order(detail.data?.orderId ?? ''),
    enabled: detail.isSuccess,
  });
  const number = detail.data?.number;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={number === undefined ? t('dialogTitleLoading') : t('dialogTitle', { number })}
        description={t('dialogDescription')}
        className="max-w-2xl"
      >
        {detail.isPending ? (
          <Skeleton className="h-64" />
        ) : detail.isError ? (
          <ErrorNotice error={detail.error} onRetry={() => void detail.refetch()} />
        ) : (
          <div className="flex flex-col gap-5">
            <dl className="grid gap-3 sm:grid-cols-2">
              <Fact label={t('list.status')}>
                <ReturnStatusPill status={detail.data.status} />
              </Fact>
              <Fact label={t('list.resolution')}>{t(`resolution.${detail.data.resolution}`)}</Fact>
              <Fact label={t('list.order')}>
                {order.data ? `#${String(order.data.orderNumber)}` : '…'}
              </Fact>
              <Fact label={t('list.customer')}>
                {order.data
                  ? `${order.data.shippingAddress.firstName} ${order.data.shippingAddress.lastName} · ${order.data.email}`
                  : '…'}
              </Fact>
              <Fact label={t('list.createdAt')}>{formatDate(detail.data.createdAt, locale)}</Fact>
              <Fact label={t('receivedAt')}>
                {detail.data.receivedAt ? formatDate(detail.data.receivedAt, locale) : '—'}
              </Fact>
              <Fact label={t('list.approvedAmount')}>
                {detail.data.approvedAmount === null ? '—' : formatChf(detail.data.approvedAmount)}
              </Fact>
            </dl>
            {detail.data.customerComment && (
              <Note label={t('customerComment')}>{detail.data.customerComment}</Note>
            )}
            {detail.data.staffNote && <Note label={t('staffNote')}>{detail.data.staffNote}</Note>}
            {order.isError && (
              <ErrorNotice error={order.error} onRetry={() => void order.refetch()} />
            )}
            <ReturnItems items={detail.data.items} order={order.data} />
            {nextStatuses[detail.data.status].length > 0 ? (
              <ReturnStatusForm
                detail={detail.data}
                next={nextStatuses[detail.data.status]}
                onDone={() => {
                  onOpenChange(false);
                }}
              />
            ) : (
              <p className="text-small">{t('closed')}</p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-small font-bold">{label}</dt>
      <dd className="break-words">{children}</dd>
    </div>
  );
}

function Note({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded-card bg-tint-ciel p-3">
      <p className="text-small font-bold">{label}</p>
      <p className="whitespace-pre-line">{children}</p>
    </div>
  );
}
