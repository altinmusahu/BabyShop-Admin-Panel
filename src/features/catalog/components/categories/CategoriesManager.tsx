import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { useLocale, useTranslations } from 'use-intl';
import { isLocale, locales } from '@/shared/i18n/config';
import { useSearchState } from '@/shared/lib/useSearchState';
import { Card, ErrorNotice, FilterTabs, Skeleton } from '@/shared/ui';
import { catalogQueries } from '@/features/catalog/api/queries';
import { CategoriesTable } from './CategoriesTable';
import { NewCategoryDialog } from './NewCategoryDialog';

/** `?langue=de`; empty means the interface language. */
const categoriesParams = z.object({ langue: z.string().catch('') });

/** The shop's categories in one language, and "+ Nouvelle catégorie". */
export function CategoriesManager() {
  const t = useTranslations('products.categories');
  const tLanguages = useTranslations('languages');
  const interfaceLocale = useLocale();
  const [params, , hrefFor] = useSearchState(categoriesParams);
  const language = isLocale(params.langue)
    ? params.langue
    : isLocale(interfaceLocale)
      ? interfaceLocale
      : 'fr';
  const categories = useQuery(catalogQueries.categoryTranslations(language));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <FilterTabs
          label={t('languageFilter')}
          current={language}
          tabs={locales.map((code) => ({
            value: code,
            href: hrefFor({ langue: code }),
            label: tLanguages(code),
          }))}
        />
        <NewCategoryDialog />
      </div>
      <Card padding="none" className="p-3 sm:px-4 sm:py-5">
        {categories.isPending ? (
          <Skeleton className="h-60" />
        ) : categories.isError ? (
          <ErrorNotice error={categories.error} onRetry={() => void categories.refetch()} />
        ) : (
          <CategoriesTable categories={categories.data} language={language} />
        )}
      </Card>
    </div>
  );
}
