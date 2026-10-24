import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useFormatter, useTranslations } from 'use-intl';
import type { Locale } from '@/shared/i18n/config';
import { formatDate } from '@/shared/lib/dates';
import { Card, CardTitle, StatusPill } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import type { ProductDetail } from '@/features/catalog/api/schemas';
import { ProductStatusPill } from '../ProductStatusPill';

type ProductOverviewProps = { product: ProductDetail; locale: Locale };

/** What the product is (classification, VAT, labels) and its texts in the language shown. */
export function ProductOverview({ product, locale }: ProductOverviewProps) {
  const t = useTranslations('products.detail');
  const tList = useTranslations('products.list');
  const format = useFormatter();
  const categories = useQuery(catalogQueries.categoryTranslations(locale));
  const category = categories.data?.find((item) => item.categoryId === product.categoryId);

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
      <Card className="flex flex-col gap-5">
        <CardTitle>{t('contentTitle')}</CardTitle>
        {product.name === null ? (
          <p className="rounded-field bg-tint-soleil px-4 py-3 font-bold text-ambre">
            {t('notTranslated')}
          </p>
        ) : (
          <dl className="flex flex-col gap-4">
            <Row label={t('description')}>{product.description ?? '—'}</Row>
            <Row label={t('metaTitle')}>{product.metaTitle ?? '—'}</Row>
            <Row label={t('metaDescription')}>{product.metaDescription ?? '—'}</Row>
          </dl>
        )}
      </Card>
      <Card className="flex flex-col gap-5">
        <CardTitle>{t('settingsTitle')}</CardTitle>
        <dl className="flex flex-col gap-4">
          <Row label={t('status')}>
            <ProductStatusPill status={product.status} />
          </Row>
          <Row label={t('category')}>{category?.name ?? '—'}</Row>
          <Row label={t('brand')}>{product.brandName}</Row>
          <Row label={t('vatRate')}>
            {format.number(product.vatRate / 100, { style: 'percent', maximumFractionDigits: 2 })}
          </Row>
          <Row label={t('publishedAt')}>
            {product.publishedAt ? formatDate(product.publishedAt, locale) : '—'}
          </Row>
          {(product.isFeatured || product.isOrganic) && (
            <Row label={tList('labels')}>
              <span className="flex flex-wrap gap-1.5">
                {product.isFeatured && <StatusPill tone="coeur">{tList('featured')}</StatusPill>}
                {product.isOrganic && <StatusPill tone="menthe">{tList('organic')}</StatusPill>}
              </span>
            </Row>
          )}
        </dl>
      </Card>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-small font-bold text-encre/75">{label}</dt>
      <dd className="whitespace-pre-line">{children}</dd>
    </div>
  );
}
