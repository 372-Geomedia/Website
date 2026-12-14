import Link from 'next/link';
import { PageIntro } from '@/components/site/page-intro';
import { ProductImage } from '@/components/site/product-image';
import { pageMetadata } from '@/lib/page-metadata';
import { products } from '@/lib/products';

export const metadata = pageMetadata('Products', 'Explore 372 Strata for Texas subsurface geology, Parcelwise for appraisal district parcel records, Geofara for field mapping, LeveeGuard for flood fight operations and Rainsight Radar for live radar and storm replay.');

export default function ProductsPage() {
  return (
    <>
      <PageIntro
        label="Products"
        title="Products"
        description="Explore the geology around a well, trace a parcel through an ownership change, map assets in the field, coordinate a levee patrol or replay a storm on radar."
      />
      <nav className="shell product-menu" aria-label="Products">
        {products.map(product => (
          <article className="product-card" key={product.slug}>
            <p className="eyebrow"><span className="red-square" />{product.category}</p>
            <h2><Link href={`/products/${product.slug}`}>{product.name}</Link></h2>
            <p className="product-summary">{product.summary}</p>
            <ProductImage product={product} thumbnail />
          </article>
        ))}
      </nav>
    </>
  );
}
