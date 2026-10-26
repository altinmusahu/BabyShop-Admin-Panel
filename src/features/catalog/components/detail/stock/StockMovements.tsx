import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'use-intl';
import { formatDate, formatTime } from '@/shared/lib/dates';
import { ErrorNotice, Skeleton } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';

/** Every change of this variant's stock, newest first: when, why, how many, and the note. */
export function StockMovements({ variantId }: { variantId: string }) {
  const t = useTranslations('products.stock');
  const locale = useLocale();
  const movements = useQuery(catalogQueries.stockMovements(variantId));

  return (
    <section aria-labelledby={`movements-${variantId}`} className="flex flex-col gap-3">
      <h3 id={`movements-${variantId}`} className="font-display text-body font-semibold">
        {t('history')}
      </h3>
      {movements.isPending ? (
        <Skeleton className="h-24" />
      ) : movements.isError ? (
        <ErrorNotice error={movements.error} onRetry={() => void movements.refetch()} />
      ) : movements.data.length === 0 ? (
        <p className="text-small">{t('noHistory')}</p>
      ) : (
        <ol className="flex max-h-64 flex-col divide-y-2 divide-line overflow-y-auto rounded-card ring-2 ring-line">
          {movements.data.map((movement) => (
            <li key={movement.id} className="flex items-start justify-between gap-4 px-4 py-3">
              <div className="flex flex-col">
                <span className="font-bold">{t(`type.${movement.type}`)}</span>
                <span className="text-small text-encre/75 tabular-nums">
                  {formatDate(movement.createdAt, locale)} {formatTime(movement.createdAt, locale)}
                </span>
                {movement.note && <span className="text-small">{movement.note}</span>}
              </div>
              <span
                className={`font-display font-semibold tabular-nums ${
                  movement.quantityChange < 0 ? 'text-rouge' : 'text-sapin'
                }`}
              >
                {movement.quantityChange > 0
                  ? `+${String(movement.quantityChange)}`
                  : movement.quantityChange}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
