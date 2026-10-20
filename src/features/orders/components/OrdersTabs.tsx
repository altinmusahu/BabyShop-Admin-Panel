import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';
import { FilterTabs } from '@/shared/ui';
import { ordersQueries } from '../api/queries';
import { orderViews, type OrderView } from '../api/schemas';

type OrdersTabsProps = {
  current: OrderView;
  hrefFor: (view: OrderView) => string;
};

/** "À préparer (5) · Expédiées (18) · Livrées · Retours (1) · Toutes". */
export function OrdersTabs({ current, hrefFor }: OrdersTabsProps) {
  const t = useTranslations('orders.tabs');
  const tabs = useQuery(ordersQueries.tabs());

  return (
    <FilterTabs
      label={t('label')}
      current={current}
      tabs={orderViews.map((view) => {
        const count = tabs.data?.find((tab) => tab.view === view)?.count ?? null;
        return {
          value: view,
          href: hrefFor(view),
          label: count === null ? t(view) : t('withCount', { label: t(view), count }),
        };
      })}
    />
  );
}
