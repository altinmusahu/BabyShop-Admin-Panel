import { useTranslations } from 'use-intl';
import { formatChf } from '@/shared/lib/money';
import { StatusPill } from '@/shared/ui';
import type { ReturnDetail, ReturnOrder } from '../api/schemas';

type ReturnItemsProps = { items: ReturnDetail['items']; order: ReturnOrder | undefined };

/** The lines sent back: product (from the order), quantity, reason, back to stock or not. */
export function ReturnItems({ items, order }: ReturnItemsProps) {
  const t = useTranslations('returns');

  return (
    <ul className="flex flex-col divide-y-2 divide-line rounded-card border-2 border-line">
      {items.map((item) => {
        const line = order?.items.find((orderItem) => orderItem.id === item.orderItemId);
        return (
          <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 p-3">
            <span className="flex min-w-0 flex-col">
              <span className="font-bold">{line?.productName ?? t('unknownItem')}</span>
              {line && (
                <span className="text-small font-semibold text-encre/75">
                  {[line.variantName, line.sku].filter(Boolean).join(' · ')}
                </span>
              )}
              <span className="text-small">{t(`reason.${item.reason}`)}</span>
            </span>
            <span className="flex flex-col items-end gap-1 text-small">
              <span className="font-bold tabular-nums">
                {t('quantityOf', { returned: item.quantity, ordered: line?.quantity ?? '?' })}
              </span>
              {line && (
                <span className="tabular-nums">
                  {t('lineTotal', { amount: formatChf(line.lineTotal) })}
                </span>
              )}
              {item.restock ? (
                <StatusPill tone="menthe">{t('restock')}</StatusPill>
              ) : (
                <StatusPill tone="neutral">{t('noRestock')}</StatusPill>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
