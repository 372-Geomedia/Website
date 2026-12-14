import Link from 'next/link';
import { PageIntro } from '@/components/site/page-intro';
import { ProductImage } from '@/components/site/product-image';
import { pageMetadata } from '@/lib/page-metadata';
import { listedProducts } from '@/lib/products';

export const metadata = pageMetadata('Products', 'Software from 372 GeoMedia, including Garmin Mosaic: a free, open-source Windows app that turns Garmin sidescan sonar recordings into GeoTIFF maps.');

// Only listed products appear here. Drafts stay reachable by their own URLs.
export default function ProductsPage() {
  return (
    <>
      <PageIntro
        label="Products"
        title="Products"
        description="Software we build and share. Garmin Mosaic turns Garmin sidescan sonar recordings into maps your GIS can open, free and open source."
      />
      <nav className="shell product-menu" aria-label="Products">
        {listedProducts.map(product => (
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
