/// <reference types="vite/client" />
import Link from 'next/link';
import { Building2, Plus } from 'lucide-react';
import { Arrow } from '@/components/site/arrow';
import { ProductMark } from '@/components/site/product-eyebrow';
import { pageMetadata } from '@/lib/page-metadata';
import { products } from '@/lib/products';
import { company } from '@/lib/site-content';
import { PlanPicker, StormGallery } from './plans';
import './plans.css';

const product = products.find(item => item.slug === 'stormslicer-radar')!;

// This is a server component. Only the dedicated loopback dev server can
// pass a test checkout destination into the plan picker.
const sandbox = import.meta.env.DEV && import.meta.env.MODE === 'stormslicer-sandbox'
  ? {
      account: 'http://127.0.0.1:8422/account',
      instructions: 'Use a test account and a Stripe test card. No real payment will be taken.',
      button: 'Continue to sandbox',
    }
  : undefined;

export const metadata = {
  ...pageMetadata('Stormslicer plans', 'Compare a one-time Stormslicer Radar desktop license with individual and office subscriptions for web and desktop.'),
  icons: { icon: product.appIcon },
  robots: { index: false, follow: false },
};

function inquiry(subject: string, body: string) {
  return `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const beta = inquiry(
  product.beta?.subject ?? 'Join the Stormslicer Radar beta',
  'Hello 372 GeoMedia,\n\nI’d like to join the Stormslicer Radar beta.',
);

const quote = inquiry(
  'Stormslicer Web enterprise quote',
  'Hello 372 GeoMedia,\n\nPlease send a quote for Stormslicer Web.\n\nOrganization\n\nNumber of users\n\nPurchasing requirements\n',
);

const questions = [
  {
    title: 'Should I buy a desktop key or subscribe?',
    answer: <>A desktop key gives you permanent access on one computer. Activate it online once. Choose a subscription if you also want to use Stormslicer in a browser or share a plan with your office. Each subscriber signs in with a 372 account, and the desktop app checks the subscription online. <Link href="/products/stormslicer-radar#screenshots">See Stormslicer in action</Link>.</>,
  },
  {
    title: 'Can I move my desktop license to a new computer?',
    answer: <>Yes. On your old computer, open Settings → License → Transfer license to another computer. Check out the license there, then activate the same key on your new computer.</>,
  },
  {
    title: 'Can I use Stormslicer on a work computer?',
    answer: <>Every subscription includes the web app, which runs without installing anything. You’ll need an internet connection and a browser with WebGL 2 enabled. Some workplaces restrict graphics acceleration or access to weather data. <a href={beta}>Join the beta</a> to test your setup before purchasing.</>,
  },
  {
    title: 'How does Office Annual work?',
    answer: <>One annual subscription covers five named users. The buyer can invite staff by email and reassign seats from their account. Each invitation reserves a seat for up to seven days. All five seats renew together. If your office needs different purchasing terms, <a href={quote}>request a quote</a>.</>,
  },
  {
    title: 'Does the person paying need a seat?',
    answer: <>Only if they use the radar. Each person who uses Stormslicer signs in with their own account. An office can assign all five seats to staff even if someone else pays.</>,
  },
  {
    title: 'Are the mobile apps included?',
    answer: <>The iOS and Android apps are separate purchases through the App Store and Google Play.</>,
  },
];

export default function StormslicerPlans() {
  return (
    <div className="sw-plans">
      <header className="sw-hero">
        <div className="shell">
          <div className="sw-intro">
            <p className="eyebrow"><ProductMark product={product} />Plans &amp; pricing</p>
            <h1>Stormslicer Radar<span className="red-period">.</span></h1>
            <p>Compare a permanent desktop license with subscriptions for desktop and browser access.</p>
            <a className="text-link" href={beta}>Join the beta <Arrow diagonal /></a>
          </div>
          <StormGallery />
        </div>
      </header>

      <section className="shell sw-offers" aria-labelledby="plans-heading">
        <div className="sw-heading">
          <h2 id="plans-heading">Compare options</h2>
          {sandbox
            ? <p>Have a test account? <a href={sandbox.account}>Sign in <Arrow diagonal /></a></p>
            : <p>Pricing preview · Purchases aren’t open yet</p>}
        </div>
        <PlanPicker beta={beta} sandbox={sandbox} />
        <div className="sw-enterprise">
          <Building2 size={28} strokeWidth={1.5} aria-hidden="true" />
          <h3>Enterprise</h3>
          <p>Need more than five seats or custom purchasing terms?</p>
          <a className="text-link" href={quote}>Request a quote <Arrow diagonal /></a>
        </div>
        <p className="sw-note">Mobile apps sold separately. Prices are in USD before applicable taxes.{sandbox && ' Sandbox only. No real payments will be taken.'}</p>
      </section>

      <section className="sw-questions" aria-labelledby="questions-heading">
        <div className="shell">
          <h2 id="questions-heading">Common questions</h2>
          <div>
            {questions.map(({ title, answer }) => (
              <details key={title}>
                <summary>{title} <Plus size={21} aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
