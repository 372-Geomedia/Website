import Link from 'next/link';
import { PageIntro } from '@/components/site/page-intro';
import { ProductEyebrow } from '@/components/site/product-eyebrow';
import { ProductImage } from '@/components/site/product-image';
import { pageMetadata } from '@/lib/page-metadata';
import { listedProducts } from '@/lib/products';

export const metadata = pageMetadata('Products', 'Explore Garmin Mosaic for sidescan sonar, 372 Strata for Texas geology, Fieldfare for crop and ranch reports, and Stormslicer Radar for live and archived weather radar.');

// Only listed products appear here. Drafts stay reachable by their own URLs.
export default function ProductsPage() {
  return (
    <>
      <PageIntro
        label="Products"
        title="Products"
        description="Map a lakebed, screen a Texas prospect, scout a field or follow a storm."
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
