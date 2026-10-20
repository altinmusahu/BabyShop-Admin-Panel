import type { LoaderFunctionArgs } from 'react-router';
import { queryClient } from '@/app/queryClient';
import { catalogQueries } from '@/features/catalog';

/** Loads the product before the page shows, so the form starts with its values. */
export async function productEditLoader({ params }: LoaderFunctionArgs) {
  await queryClient.query(catalogQueries.product(params.productId ?? ''));
  return null;
}
