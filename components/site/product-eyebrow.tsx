import type { Product } from '@/lib/products';

/** A product's category, tagged Beta while the product is in an open beta. */
export function ProductEyebrow({ product }: { product: Product }) {
  return (
    <p className="eyebrow">
      <span className="red-square" />
      {product.category}
      {product.beta && <span className="product-tag">Beta</span>}
    </p>
  );
}
