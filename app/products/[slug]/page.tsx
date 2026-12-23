import { Fragment, type CSSProperties } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Arrow } from '@/components/site/arrow';
import { ProductEyebrow, ProductMark } from '@/components/site/product-eyebrow';
import { ProductIcon } from '@/components/site/product-icon';
import { ProductImage } from '@/components/site/product-image';
import { ProductMotif } from '@/components/site/product-motif';
import { ProductScreenshots } from '@/components/site/product-screenshots';
import { pageMetadata } from '@/lib/page-metadata';
import { products, type Product } from '@/lib/products';
import { company } from '@/lib/site-content';
import '../product-detail.css';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

function findProduct(slug: string) {
  return products.find(product => product.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = findProduct((await params).slug);
  const metadata = pageMetadata(product.name, product.summary);
  if (product.appIcon) metadata.icons = { icon: product.appIcon };
  // Drafts stay reachable by URL but out of search results.
  return product.listed ? metadata : { ...metadata, robots: { index: false, follow: false } };
}

const themeOf = (product: Product) => ({ '--accent': product.accent, '--accent-ink': product.accentInk }) as CSSProperties;

/** The email call to action: a request to join the beta when there is one, otherwise an inquiry. */
function emailAction(product: Product) {
  const { label, subject, body } = product.beta ?? {
    label: product.inquiryLabel ?? `Ask about ${product.name}`,
    subject: `Inquiry about ${product.name}`,
    body: '',
  };
  const query = `subject=${encodeURIComponent(subject)}${body && `&body=${encodeURIComponent(body)}`}`;
  return { label, href: `mailto:${company.email}?${query}` };
}

type EmailAction = ReturnType<typeof emailAction>;

/** The closing section's label for each kind of call to action. */
function ctaEyebrow({ download, signup, beta }: Product) {
  if (download) return 'Free download';
  if (signup) return 'Get started';
  return beta ? 'Beta release' : 'Start a conversation';
}

/** A download, direct signup or email inquiry. */
function PrimaryActions({ product, email, place }: { product: Product; email: EmailAction; place: 'hero' | 'closing' }) {
  const { download, signup, resources } = product;
  const action = signup ?? email;
  return (
    <div className={place === 'hero' ? 'pdp-actions' : 'pdp-cta-actions'}>
      {download ? (
        <>
          <a className="button button-red pdp-download" href={download.href}>{download.label} <Arrow className="pdp-arrow-down" /></a>
          <a className="text-link light-link" href={download.source.href}>{download.source.label} <Arrow diagonal /></a>
          <p className="pdp-download-note mono">
            {download.details.map((detail, index) => <Fragment key={detail}>{index > 0 && ' · '}<span>{detail}</span></Fragment>)}
          </p>
        </>
      ) : (
        <>
          <a className="button button-red" href={action.href}>{action.label} <Arrow diagonal /></a>
          {place === 'hero' && !resources?.length && (
            <a className="text-link light-link" href="#screenshots">See it in action <Arrow className="pdp-arrow-down" /></a>
          )}
        </>
      )}
      {resources && (
        <div className="pdp-resources">
          {resources.map(({ href, label }) => (
            <a key={href} className="text-link light-link" href={href}>{label} <Arrow /></a>
          ))}
        </div>
      )}
      {!download && !signup && place === 'closing' && <p className="mono">Opens an email to {company.email}</p>}
    </div>
  );
}

export default async function ProductPage({ params }: Props) {
  const product = findProduct((await params).slug);
  const email = emailAction(product);
  const navAction = product.download ?? product.signup ?? email;
  // Listed pages link only to other listed products; drafts link to the other drafts.
  const others = products.filter(({ slug, listed }) => slug !== product.slug && !listed === !product.listed);

  return (
    <div className="pdp" data-product={product.slug} style={themeOf(product)}>
      <header className="pdp-hero">
        <div className="pdp-hero-bg" aria-hidden="true"><ProductMotif name={product.motif} /></div>
        <div className="shell">
          <nav className="breadcrumb mono" aria-label="Breadcrumb">
            <ol><li><Link href="/products">Products</Link></li><li aria-current="page">{product.name}</li></ol>
          </nav>
          <div className="pdp-hero-grid">
            <div className="pdp-hero-copy">
              <ProductEyebrow product={product} />
              <h1>{product.name}<span className="red-period">.</span></h1>
              <p className="pdp-headline">{product.headline}</p>
              <p className="pdp-intro">{product.introduction}</p>
              <ul className="pdp-badges" aria-label={`${product.name} at a glance`}>
                {product.badges.map(badge => <li key={badge}>{badge}</li>)}
              </ul>
              <PrimaryActions product={product} email={email} place="hero" />
            </div>
            <div className="pdp-stage">
              <ProductImage
                product={product}
                overlay={product.callouts.map((callout, index) => (
                  <div key={callout.label} className={`pdp-callout pdp-callout-${index + 1}`}>
                    <span className="mono">{callout.label}</span>
                    <strong>{callout.value}</strong>
                  </div>
                ))}
              />
            </div>
          </div>
        </div>
      </header>

      <section className="pdp-stats" aria-label={`${product.name} by the numbers`}>
        <div className="shell">
          <ul style={{ '--stats': product.highlights.length } as CSSProperties}>
            {product.highlights.map(item => (
              <li key={item.label} className="pdp-stat pdp-reveal">
                <p className="pdp-stat-value">{item.value}</p>
                <p className="pdp-stat-label">{item.label}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="shell pdp-pitch" aria-label={`Why ${product.name}`}>
        <p className="eyebrow pdp-reveal"><span className="red-square" />Why {product.name}</p>
        <p className="pdp-pitch-text pdp-reveal">{product.pitch.lead}<span>{product.pitch.answer}</span></p>
      </section>

      <nav className="pdp-nav" aria-label={`${product.name} page sections`}>
        <div className="shell pdp-nav-inner">
          <span className="pdp-nav-name mono"><ProductMark product={product} />{product.name}</span>
          <div className="pdp-nav-links">
            <a href="#screenshots">Screenshots</a>
            <a href="#workflow">Workflow</a>
            <a href="#capabilities">Capabilities</a>
            {product.trial && <a href="#trial">{product.trial.account ? 'Pricing' : 'Trial'}</a>}
          </div>
          <a className="pdp-nav-cta" href={navAction.href}>{product.download ? 'Download' : navAction.label}</a>
        </div>
      </nav>

      <ProductScreenshots product={product} />

      <section className="pdp-workflow" aria-labelledby="workflow">
        <div className="shell pdp-workflow-grid">
          <div className="pdp-workflow-intro">
            <p className="eyebrow"><span className="red-square" />A worked example</p>
            <h2 id="workflow">{product.example.title}</h2>
            <p>{product.example.description}</p>
            {product.example.link && (
              <a className="text-link light-link" href={product.example.link.href}>{product.example.link.label} <Arrow /></a>
            )}
          </div>
          <ol className="pdp-steps">
            {product.example.steps.map(step => (
              <li key={step.title} className="pdp-reveal">
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pdp-capabilities" aria-labelledby="capabilities">
        <div className="shell">
          <div className="pdp-section-head pdp-reveal">
            <p className="eyebrow"><span className="red-square" />Capabilities</p>
            <h2 id="capabilities">What you can do with {product.name}</h2>
          </div>
          <ul className="pdp-bento">
            {product.features.map(feature => (
              <li key={feature.title} className="pdp-feature pdp-reveal">
                <span className="pdp-feature-icon"><ProductIcon name={feature.icon} /></span>
                <div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {product.trial && (
        <section className="pdp-trial" aria-labelledby="trial">
          <div className="shell">
            <div className="pdp-section-head pdp-reveal">
              <p className="eyebrow"><span className="red-square" />{product.trial.account ? 'Pricing' : 'Trial and activation'}</p>
              <h2 id="trial">{product.trial.title}</h2>
              <p>{product.trial.description}</p>
            </div>
            <ol className="pdp-trial-steps">
              {product.trial.steps.map(step => (
                <li key={step.title} className="pdp-reveal">
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </li>
              ))}
            </ol>
            {product.trial.note && <p className="pdp-trial-note mono">{product.trial.note}</p>}
            {product.trial.account && (
              <div className="pdp-actions">
                <a className="button button-red" href={product.trial.account.href}>{product.trial.account.label} <Arrow diagonal /></a>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="pdp-cta" aria-labelledby="contact">
        <div className="pdp-cta-bg" aria-hidden="true"><ProductMotif name={product.motif} /></div>
        <div className="shell pdp-cta-inner">
          <p className="eyebrow"><span className="red-square" />{ctaEyebrow(product)}</p>
          <h2 id="contact">{product.inquiry}</h2>
          <PrimaryActions product={product} email={email} place="closing" />
          {product.download && <p className="pdp-cta-support">Questions or feedback? Email <a href={email.href}>{company.email}</a></p>}
          {product.legalLinks && (
            <p className="pdp-cta-support">
              {product.legalLinks.map(({ href, label }, index) => (
                <Fragment key={href}>{index > 0 && ' · '}<a href={href}>{label}</a></Fragment>
              ))}
            </p>
          )}
          {product.notice && <p className="pdp-notice">{product.notice}</p>}
        </div>
      </section>

      {others.length > 0 && (
        <section className="shell pdp-more" aria-labelledby="more-products">
          <div className="pdp-more-head">
            <h2 id="more-products">More from 372 GeoMedia</h2>
            <Link className="text-link" href="/products">All products <Arrow /></Link>
          </div>
          <ul style={{ '--more': others.length } as CSSProperties}>
            {others.map(other => (
              <li key={other.slug} style={themeOf(other)}>
                <Link href={`/products/${other.slug}`}>
                  <ProductEyebrow product={other} />
                  <h3>{other.name}</h3>
                  <p>{other.summary}</p>
                  <span className="pdp-more-link">Explore {other.name} <Arrow /></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
