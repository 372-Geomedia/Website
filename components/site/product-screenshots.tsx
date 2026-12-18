import { Fragment, type CSSProperties } from 'react';
import Image from 'next/image';
import type { Product, ProductScreenshot, ScreenshotGroup } from '@/lib/products';
import { Arrow } from './arrow';
import { ImageCredits } from './product-image';

function ScreenLink({ screen, sizes }: { screen: ProductScreenshot; sizes: string }) {
  return (
    <a className="screen-link" href={screen.src} aria-label={`View full size: ${screen.title}`}>
      <Image src={screen.src} alt={screen.alt} width={screen.width} height={screen.height} sizes={sizes} />
      <span aria-hidden="true">View full size</span>
    </a>
  );
}

// Each topic has its own native radio group. All views and full-size links
// are present in the static export and work without client-side scripting.
function ScreenGroup({ group, index, frame }: { group: ScreenshotGroup; index: number; frame: Product['frame'] }) {
  const id = `screen-group-${index + 1}`;
  return (
    <fieldset className="pdp-tour" aria-labelledby={id} style={{ '--views': group.views.length } as CSSProperties}>
      <div className="pdp-tour-heading">
        <p className="pdp-shot-number mono"><b>{String(index + 1).padStart(2, '0')}</b>{group.sample && ' / Sample data'}</p>
        <h3 id={id}>{group.title}</h3>
      </div>
      {group.views.map((screen, i) => {
        const input = `${id}-${i}`;
        return (
          <Fragment key={screen.src}>
            <input className="sr-only" type="radio" name={id} id={input} defaultChecked={i === 0} aria-describedby={`${input}-caption`} />
            <label htmlFor={input}>{screen.title}<Arrow /></label>
            <figure className={screen.height > screen.width ? 'pdp-portrait' : undefined}>
              <div className={frame === 'tablet' ? 'pdp-tablet' : 'pdp-window'}>
                <ScreenLink screen={screen} sizes="(max-width: 900px) 90vw, 60vw" />
              </div>
              <figcaption id={`${input}-caption`}>
                <p>{screen.caption}</p>
                <ImageCredits credits={screen.credits} />
              </figcaption>
            </figure>
          </Fragment>
        );
      })}
    </fieldset>
  );
}

export function ProductScreenshots({ product }: { product: Product }) {
  const total = String(product.screenshots?.length ?? 0).padStart(2, '0');
  return (
    <section className="pdp-screens" id="screenshots" aria-labelledby="screenshots-title">
      <div className="shell">
        <div className="pdp-section-head pdp-reveal">
          <p className="eyebrow"><span className="red-square" />Inside the product</p>
          <h2 id="screenshots-title">Inside {product.name}</h2>
          <p>{product.screenshotIntro}</p>
        </div>
        <div className="pdp-shots">
          {product.screenshotGroups?.map((group, index) => <ScreenGroup key={group.title} group={group} index={index} frame={product.frame} />)}
          {product.screenshots?.map((screen, index) => {
            const wide = screen.width / screen.height > 2;
            return (
              <figure key={screen.src} className={`screen-figure pdp-shot${wide ? ' pdp-shot-wide' : ''}`}>
                <div className={`pdp-shot-media pdp-reveal ${product.frame === 'tablet' ? 'pdp-tablet' : 'pdp-window'}`}>
                  {product.frame === 'window' && (
                    <div className="pdp-window-bar" aria-hidden="true"><i /><i /><i /><span>{product.frameLabel}</span></div>
                  )}
                  <ScreenLink screen={screen} sizes={wide ? '(max-width: 900px) 92vw, 1200px' : '(max-width: 900px) 92vw, 62vw'} />
                </div>
                <figcaption className="pdp-reveal">
                  <p className="pdp-shot-number mono"><b>{String(index + 1).padStart(2, '0')}</b> / {total}</p>
                  <h3>{screen.title}</h3>
                  <p>{screen.caption}</p>
                  <ImageCredits credits={screen.credits} />
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
