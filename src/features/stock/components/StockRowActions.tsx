import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/shared/ui';
import { StockDialog } from '@/features/catalog';
import type { StockRow } from '../api/schemas';
import { rowLabel } from '../lib/rowLabel';

/** "Ajuster": the product page's stock dialog (levels, adjustment, history) for this variant. */
export function StockRowActions({ row }: { row: StockRow }) {
  const t = useTranslations('stock.list');
  const tProducts = useTranslations('products');
  const [adjusting, setAdjusting] = useState(false);

  return (
    <div className="flex justify-end">
      <Button
        variant="ghost"
        size="sm"
        aria-label={t('adjustLabel', { variant: rowLabel(row, tProducts('untitled')) })}
        onClick={() => {
          setAdjusting(true);
        }}
      >
        {t('adjust')}
      </Button>
      {adjusting && (
        <StockDialog
          productId={row.productId}
          variant={{ id: row.variantId, barcode: row.barcode, size: row.size, color: row.color }}
          open={adjusting}
          onOpenChange={setAdjusting}
        />
      )}
    </div>
  );
}
