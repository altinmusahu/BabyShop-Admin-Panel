import { useSuspenseQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { catalogQueries, ProductEditor } from '@/features/catalog';

export function ProductEditPage() {
  const { productId = '' } = useParams();
  const product = useSuspenseQuery(catalogQueries.product(productId));

  // Another product is another form: start from its saved values.
  return <ProductEditor key={productId} product={product.data} />;
}
