import { useTranslations } from 'use-intl';
import { StatusPill } from '@/shared/ui';
import { stockTone } from '../lib/stock';

type StockPillProps = {
  available: number;
  /** Customers waiting for the size to come back. */
  stockAlerts?: number;
  /** `count`: "4" in the variants table; `remaining`: "4 restants" on the dashboard. */
  format?: 'count' | 'remaining';
};

/** Units available, coloured by urgency. Sold out reads "0 · 9 alertes" / "Épuisé · 9 alertes". */
export function StockPill({ available, stockAlerts = 0, format = 'count' }: StockPillProps) {
  const t = useTranslations('stock');
  const tone = stockTone(available);

  if (available === 0) {
    const label =
      format === 'count'
        ? t('noneWithAlerts', { alerts: stockAlerts })
        : t('soldOut', { alerts: stockAlerts });
    return <StatusPill tone={tone}>{label}</StatusPill>;
  }

  return (
    <StatusPill tone={tone}>
      {format === 'count' ? available : t('remaining', { count: available })}
    </StatusPill>
  );
}
