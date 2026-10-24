import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { useLocale, useTranslations } from 'use-intl';
import { isLocale, locales, type Locale } from '@/shared/i18n/config';
import { useSearchState } from '@/shared/lib/useSearchState';
import { Breadcrumbs, ErrorNotice, FilterTabs, PageHeader, Skeleton } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import { ImagesCard } from './ImagesCard';
import { ProductOverview } from './ProductOverview';
import { VariantsCard } from './VariantsCard';

/** `?langue=de`; empty means the interface language. */
const detailParams = z.object({ langue: z.string().catch('') });

/** One product: its texts in the language picked, its classification, variants and images. */
export function ProductDetailView({ productId }: { productId: string }) {
  const t = useTranslations('products');
  const tLanguages = useTranslations('languages');
  const interfaceLocale = useLocale();
  const [params, , hrefFor] = useSearchState(detailParams);
  const fallback: Locale = isLocale(interfaceLocale) ? interfaceLocale : 'fr';
  const locale = isLocale(params.langue) ? params.langue : fallback;
  const product = useQuery(catalogQueries.product(productId, locale));

  if (product.isPending) return <Skeleton className="h-96" />;
  if (product.isError) {
    return <ErrorNotice error={product.error} onRetry={() => void product.refetch()} />;
  }

  const { data } = product;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={data.name ?? t('untitled')}
        eyebrow={
          <Breadcrumbs
            items={[
              { label: t('title'), href: '/produits' },
              { label: data.name ?? t('untitled') },
            ]}
          />
        }
      />
      <FilterTabs
        label={t('detail.languageFilter')}
        current={locale}
        tabs={locales.map((code) => ({
          value: code,
          href: hrefFor({ langue: code }),
          label: tLanguages(code),
        }))}
      />
      <ProductOverview product={data} locale={locale} />
      <VariantsCard productId={productId} variants={data.variants} />
      <ImagesCard productId={productId} images={data.images} variants={data.variants} />
    </div>
  );
}
