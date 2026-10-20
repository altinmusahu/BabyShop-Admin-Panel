import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { StockPill } from '@/features/catalog';
import { Card, CardTitle, ErrorNotice, Skeleton } from '@/shared/ui';
import { dashboardQueries } from '../api/queries';

/** Sizes about to run out, each linking to its product, and a way to the stock page. */
export function LowStockCard() {
  const t = useTranslations('dashboard.lowStock');
  const locale = useLocale();
  const lowStock = useQuery(dashboardQueries.lowStock(locale));

  return (
    <Card className="flex flex-col gap-4">
      <CardTitle>{t('title')}</CardTitle>
      {lowStock.isPending ? (
        <Skeleton className="h-40" />
      ) : lowStock.isError ? (
        <ErrorNotice error={lowStock.error} onRetry={() => void lowStock.refetch()} />
      ) : lowStock.data.length === 0 ? (
        <p className="text-body">{t('none')}</p>
      ) : (
        <ul className="flex flex-col">
          {lowStock.data.map((item) => (
            <li
              key={item.variantId}
              className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-line py-3 first:pt-0"
            >
              <Link
                to={`/produits/${item.productId}`}
                className="text-body font-bold hover:text-deep hover:underline"
              >
                {item.productName} · {item.variantLabel}
              </Link>
              <StockPill
                available={item.available}
                stockAlerts={item.stockAlerts}
                format="remaining"
              />
            </li>
          ))}
        </ul>
      )}
      <Link to="/stock" className="link self-start text-body">
        {t('restock')}
      </Link>
    </Card>
  );
}
