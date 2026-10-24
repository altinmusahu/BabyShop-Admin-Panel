import { useTranslations } from 'use-intl';
import { Field, FilterTabs, Input } from '@/shared/ui';
import { statusFilters, type StatusFilter } from '@/features/orders/hooks/useAllOrdersParams';

type AllOrdersFiltersProps = {
  status: StatusFilter;
  start: string;
  end: string;
  statusHref: (status: StatusFilter) => string;
  onPeriodChange: (period: { du?: string; au?: string }) => void;
};

/** Status pills, then the period (creation days, both included). */
export function AllOrdersFilters({
  status,
  start,
  end,
  statusHref,
  onPeriodChange,
}: AllOrdersFiltersProps) {
  const t = useTranslations('orders.all');
  const filters = Object.keys(statusFilters) as StatusFilter[];

  return (
    <div className="flex flex-col gap-5">
      <FilterTabs
        label={t('statusLabel')}
        current={status}
        tabs={filters.map((filter) => ({
          value: filter,
          href: statusHref(filter),
          label: t(`statusTabs.${filter}`),
        }))}
      />
      <fieldset className="flex flex-wrap gap-4">
        <legend className="sr-only">{t('period')}</legend>
        <Field label={t('from')} className="w-44">
          {(control) => (
            <Input
              {...control}
              type="date"
              value={start}
              max={end}
              required
              onChange={(event) => {
                if (event.target.value) onPeriodChange({ du: event.target.value });
              }}
            />
          )}
        </Field>
        <Field label={t('to')} className="w-44">
          {(control) => (
            <Input
              {...control}
              type="date"
              value={end}
              min={start}
              required
              onChange={(event) => {
                if (event.target.value) onPeriodChange({ au: event.target.value });
              }}
            />
          )}
        </Field>
      </fieldset>
    </div>
  );
}
