import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button, Card, CardTitle, EmptyState, StatusPill } from '@/shared/ui';
import type { ProductImage, Variant } from '@/features/catalog/api/schemas';
import { variantLabel } from '@/features/catalog/lib/variant';
import { AddImageDialog } from './AddImageDialog';

type ImagesCardProps = { productId: string; images: ProductImage[]; variants: Variant[] };

/** The product's photos, each tied to a variant; "+ Ajouter une image" once a variant exists. */
export function ImagesCard({ productId, images, variants }: ImagesCardProps) {
  const t = useTranslations('products.images');
  const [adding, setAdding] = useState(false);
  const label = (variantId: string) => {
    const variant = variants.find((item) => item.id === variantId);
    return variant ? variantLabel(variant) : '—';
  };

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle>{t('title')}</CardTitle>
        <Button
          variant="ghost"
          size="sm"
          disabled={variants.length === 0}
          aria-describedby={variants.length === 0 ? 'images-need-variant' : undefined}
          onClick={() => {
            setAdding(true);
          }}
        >
          {t('add')}
        </Button>
      </div>
      {variants.length === 0 && (
        <p id="images-need-variant" className="text-small">
          {t('needVariant')}
        </p>
      )}
      {images.length === 0 ? (
        <EmptyState title={t('empty.title')} body={t('empty.body')} />
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image) => (
            <li key={image.id} className="flex flex-col gap-2">
              <img
                src={image.fileUrl}
                alt={t('alt', { variant: label(image.productVariantId) })}
                loading="lazy"
                className="aspect-square w-full rounded-card bg-tint-peche object-cover ring-2 ring-line"
              />
              <span className="flex flex-wrap items-center gap-1.5 text-small font-bold">
                {label(image.productVariantId)}
                {image.isPrimary && <StatusPill tone="ciel">{t('primary')}</StatusPill>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {adding && (
        <AddImageDialog
          productId={productId}
          variants={variants}
          firstImage={images.length === 0}
          open={adding}
          onOpenChange={setAdding}
        />
      )}
    </Card>
  );
}
