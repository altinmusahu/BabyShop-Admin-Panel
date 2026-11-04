import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'use-intl';
import { Dialog, DialogContent, ErrorNotice, Skeleton } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import type { Variant } from '@/features/catalog/api/schemas';
import { variantLabel } from '@/features/catalog/lib/variant';
import { StockAdjustForm } from './StockAdjustForm';
import { StockMovements } from './StockMovements';

type StockDialogProps = {
  productId: string;
  /** What the dialog shows of the variant; the product page and the Stock screen both have it. */
  variant: Pick<Variant, 'id' | 'barcode' | 'size' | 'color'>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** "Ajuster le stock": the levels now, the adjustment, and every movement so far. */
export function StockDialog({ productId, variant, open, onOpenChange }: StockDialogProps) {
  const t = useTranslations('products.stock');
  const stock = useQuery(catalogQueries.stock(variant.id));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={t('title', { variant: variantLabel(variant) })}
        description={t('description', { barcode: variant.barcode })}
        className="max-w-xl"
      >
        <div className="flex flex-col gap-6">
          {stock.isPending ? (
            <Skeleton className="h-48" />
          ) : stock.isError ? (
            <ErrorNotice error={stock.error} onRetry={() => void stock.refetch()} />
          ) : (
            <>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(
                  [
                    ['onHand', stock.data.quantityOnHand],
                    ['reserved', stock.data.quantityReserved],
                    ['available', stock.data.available],
                    ['reorderLevel', stock.data.reorderLevel],
                  ] as const
                ).map(([key, value]) => (
                  <div key={key} className="flex flex-col gap-1 rounded-card bg-tint-ciel p-3">
                    <dt className="text-small font-bold">{t(key)}</dt>
                    <dd className="font-display text-heading font-semibold tabular-nums">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <StockAdjustForm
                productId={productId}
                variantId={variant.id}
                onHand={stock.data.quantityOnHand}
                onDone={() => {
                  onOpenChange(false);
                }}
              />
            </>
          )}
          <StockMovements variantId={variant.id} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
