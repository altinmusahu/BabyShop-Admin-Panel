import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'use-intl';
import { env } from '@/shared/config/env';
import { Breadcrumbs, Button, buttonVariants, PageHeader, SampleBadge } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import type { ProductDetail } from '@/features/catalog/api/schemas';
import { ProductStatusPill } from '../ProductStatusPill';

type ProductHeaderProps = { product: ProductDetail; formId: string; saving: boolean };

/** "Produits / Vêtements", the product's name, its status, Aperçu and Enregistrer. */
export function ProductHeader({ product, formId, saving }: ProductHeaderProps) {
  const t = useTranslations('products');
  const locale = useLocale();
  const categories = useQuery(catalogQueries.categories(locale));
  const category = categories.data?.find((item) => item.id === product.categoryId);
  const name = product.translations[locale]?.name ?? product.translations.fr?.name ?? t('untitled');

  return (
    <PageHeader
      title={name}
      eyebrow={
        <Breadcrumbs
          items={[
            { label: t('title'), href: '/produits' },
            { label: category?.parent ?? category?.label ?? '…' },
          ]}
        />
      }
      actions={
        <>
          <SampleBadge />
          <ProductStatusPill status={product.status} />
          <a
            href={new URL(product.slug, env.VITE_SHOP_URL).href}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: 'ghost' })}
          >
            {t('editor.preview')}
            <span className="sr-only">{t('editor.opensInNewTab')}</span>
          </a>
          <Button type="submit" form={formId} loading={saving}>
            {t('editor.save')}
          </Button>
        </>
      }
    />
  );
}
