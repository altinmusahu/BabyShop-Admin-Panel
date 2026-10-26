import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, useToast } from '@/shared/ui';
import { useAdjustStock } from '@/features/catalog/api/mutations';
import type { Variant } from '@/features/catalog/api/schemas';
import { variantLabel } from '@/features/catalog/lib/variant';
import { StockDialog } from './StockDialog';

const stepClass =
  'grid size-10 cursor-pointer place-items-center rounded-full bg-white text-heading font-bold ring-2 ring-line ring-inset hover:bg-lilas hover:ring-pervenche disabled:cursor-not-allowed disabled:opacity-40';

/**
 * The stock of one variant in the table: − / + correct it by one piece at once (the number moves
 * before the API answers, and goes back if it refuses), "Ajuster" opens the full adjustment.
 */
export function StockStepper({ productId, variant }: { productId: string; variant: Variant }) {
  const t = useTranslations('products.stock');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const [adjusting, setAdjusting] = useState(false);
  const adjust = useAdjustStock(productId, variant.id);
  const label = variantLabel(variant);

  const step = (quantityChange: 1 | -1) => {
    adjust.mutate(
      { quantityChange, type: 'Adjustment', note: null },
      {
        onError: (error) => {
          toast(userMessage(error, tErrors));
        },
      },
    );
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={stepClass}
        disabled={variant.available <= 0}
        aria-label={t('decrease', { variant: label })}
        onClick={() => {
          step(-1);
        }}
      >
        −
      </button>
      <output
        aria-live="polite"
        aria-label={t('availableOf', { variant: label })}
        className={`min-w-10 text-center font-display text-heading font-semibold tabular-nums ${
          variant.available <= 0 ? 'text-rouge' : ''
        }`}
      >
        {variant.available}
      </output>
      <button
        type="button"
        className={stepClass}
        aria-label={t('increase', { variant: label })}
        onClick={() => {
          step(1);
        }}
      >
        +
      </button>
      <Button
        variant="quiet"
        size="sm"
        aria-label={t('adjustLabel', { variant: label })}
        onClick={() => {
          setAdjusting(true);
        }}
      >
        {t('adjust')}
      </Button>
      {adjusting && (
        <StockDialog
          productId={productId}
          variant={variant}
          open={adjusting}
          onOpenChange={setAdjusting}
        />
      )}
    </div>
  );
}
