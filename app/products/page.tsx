import Link from 'next/link';
import { PageIntro } from '@/components/site/page-intro';
import { ProductEyebrow } from '@/components/site/product-eyebrow';
import { ProductImage } from '@/components/site/product-image';
import { pageMetadata } from '@/lib/page-metadata';
import { listedProducts } from '@/lib/products';

export const metadata = pageMetadata('Products', 'Software from 372 GeoMedia: Garmin Mosaic, free sidescan sonar mapping for Windows, and Rainsight Radar, live and replayed weather radar now in beta.');

// Only listed products appear here. Drafts stay reachable by their own URLs.
export default function ProductsPage() {
  return (
    <>
      <PageIntro
        label="Products"
        title="Products"
        description="Software we build and share. Garmin Mosaic turns Garmin sidescan sonar recordings into maps your GIS can open, free and open source. Rainsight Radar, now in beta, puts live and archived weather radar on one map."
      />
      <nav className="shell product-menu" aria-label="Products">
        {listedProducts.map(product => (
          <article className="product-card" key={product.slug}>
            <ProductEyebrow product={product} />
            <h2><Link href={`/products/${product.slug}`}>{product.name}</Link></h2>
            <p className="product-summary">{product.summary}</p>
            <ProductImage product={product} thumbnail />
          </article>
        ))}
      </nav>
    </>
  );
}
