import Image from 'next/image';
import type { Product } from '@/lib/products';

export function ProductMark({ product }: { product: Product }) {
  return product.appIcon
    ? <Image className="product-app-icon" src={product.appIcon} alt="" width={24} height={24} />
    : <span className="red-square" />;
}

/** A product's category, tagged Beta while the product is in an open beta. */
export function ProductEyebrow({ product }: { product: Product }) {
  return (
    <p className="eyebrow">
      <ProductMark product={product} />
      {product.category}
      {product.beta && <span className="product-tag">Beta</span>}
    </p>
  );
}
