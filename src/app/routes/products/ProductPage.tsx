import { useParams } from 'react-router';
import { ProductDetailView } from '@/features/catalog';

export function ProductPage() {
  const { productId = '' } = useParams();

  // Another product starts from its own state (language tab, dialogs).
  return <ProductDetailView key={productId} productId={productId} />;
}
