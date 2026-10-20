import { useRef } from 'react';
import { useController, useFormContext } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { cn } from '@/shared/lib/cn';
import { Card, CardTitle, useToast } from '@/shared/ui';
import { useAddImage } from '@/features/catalog/api/mutations';
import type { ProductImage } from '@/features/catalog/api/schemas';
import type { ProductFormInput } from '@/features/catalog/schemas/productSchema';
import { ProductPhoto } from '../ProductPhoto';

type ImagesCardProps = { productId: string; images: readonly ProductImage[] };

const slotClass = 'size-28 shrink-0 rounded-[20px] sm:size-36';

/** The photos; the outlined one is the main photo. Adding a photo uploads it right away. */
export function ImagesCard({ productId, images }: ImagesCardProps) {
  const t = useTranslations('products.editor');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const addImage = useAddImage(productId);
  const { control } = useFormContext<ProductFormInput>();
  const { field } = useController({ control, name: 'primaryImageId' });

  const upload = (file: File | undefined) => {
    if (!file) return;
    addImage.mutate(file, {
      onSuccess: () => {
        toast(t('photoAdded'));
      },
      onError: (error) => {
        toast(userMessage(error, tErrors));
      },
    });
  };

  return (
    <Card className="flex flex-col gap-4">
      <CardTitle>{t('imagesTitle')}</CardTitle>
      <ul className="flex flex-wrap gap-4">
        {images.map((image, index) => {
          const primary = field.value === image.id;
          return (
            <li key={image.id}>
              <button
                type="button"
                aria-pressed={primary}
                aria-label={
                  primary
                    ? t('primaryPhoto', { index: index + 1 })
                    : t('makePrimary', { index: index + 1 })
                }
                onClick={() => {
                  field.onChange(image.id);
                }}
                className={cn(
                  slotClass,
                  'cursor-pointer p-1 ring-inset',
                  primary ? 'ring-3 ring-deep' : 'ring-0 hover:ring-2 hover:ring-pervenche',
                )}
              >
                <ProductPhoto image={image} alt="" />
              </button>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            aria-busy={addImage.isPending || undefined}
            onClick={() => fileInput.current?.click()}
            className={cn(
              slotClass,
              'grid cursor-pointer place-items-center border-2 border-dashed border-line px-3 text-center font-display font-semibold text-deep hover:border-pervenche',
            )}
          >
            {addImage.isPending ? t('uploading') : t('addPhoto')}
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(event) => {
              upload(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
        </li>
      </ul>
    </Card>
  );
}
