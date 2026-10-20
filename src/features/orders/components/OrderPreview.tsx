import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'use-intl';
import { Card, ErrorNotice, Skeleton } from '@/shared/ui';
import { ordersQueries } from '../api/queries';
import { orderLabel } from '../lib/format';
import { InternalNoteDialog } from './InternalNoteDialog';
import { MarkShippedButton } from './MarkShippedButton';
import { OrderNotes } from './OrderNotes';

/** The side panel: who, where, what, how it was paid, and the next action. */
export function OrderPreview({ orderId }: { orderId: string }) {
  const t = useTranslations('orders.preview');
  const tOrders = useTranslations('orders');
  const locale = useLocale();
  const order = useQuery(ordersQueries.detail(orderId, locale));

  return (
    <Card aria-labelledby="order-preview-title" role="region" className="flex flex-col gap-4">
      <p className="eyebrow text-encre/70">{t('eyebrow')}</p>
      {order.isPending ? (
        <Skeleton className="h-72" />
      ) : order.isError ? (
        <ErrorNotice error={order.error} onRetry={() => void order.refetch()} />
      ) : (
        <>
          <h2 id="order-preview-title" className="-mt-2 text-figure font-semibold">
            {orderLabel(order.data.orderNumber)}
          </h2>
          <address className="flex flex-col gap-0.5 text-body not-italic">
            <span>
              <strong className="font-bold">
                {order.data.firstName} {order.data.lastName}
              </strong>
              <span className="text-encre/75"> · {order.data.email}</span>
            </span>
            <span className="text-encre/75">
              {order.data.street}, {order.data.postalCode} {order.data.city}
            </span>
          </address>
          <ul className="flex flex-col gap-2 border-t-2 border-dashed border-line pt-4 text-body font-bold">
            {order.data.items.map((item) => (
              <li key={item.id}>
                {t('item', {
                  quantity: item.quantity,
                  product: item.productName,
                  variant: item.variantLabel,
                })}
              </li>
            ))}
          </ul>
          <p className="text-body text-encre/75">
            {[
              order.data.couponCode && t('coupon', { code: order.data.couponCode }),
              order.data.freeShipping && t('freeShipping'),
              t('paidWith', { method: tOrders(`payment.${order.data.paymentMethod}`) }),
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <div className="flex flex-col gap-3 pt-1">
            {order.data.fulfillment === 'ToPrepare' && (
              <MarkShippedButton
                orderId={order.data.id}
                label={orderLabel(order.data.orderNumber)}
              />
            )}
            <InternalNoteDialog
              orderId={order.data.id}
              orderLabel={orderLabel(order.data.orderNumber)}
            />
          </div>
          <OrderNotes notes={order.data.notes} />
        </>
      )}
    </Card>
  );
}
