'use client';

import { useRef, useState } from 'react';
import { CalendarDays, CalendarRange, Check, ChevronLeft, ChevronRight, Minus, Monitor, Users, X } from 'lucide-react';
import { Arrow } from '@/components/site/arrow';

const storms = [
  { image: 'ian-comparison', name: 'Hurricane Ian', site: 'KTBW', date: '28 Sep 2022' },
  { image: 'oklahoma-3d', name: 'Western Oklahoma', site: 'KTLX', date: '06 May 2024' },
  { image: 'ian-velocity-3d', name: 'Ian in 3D', site: 'KTBW', date: '28 Sep 2022' },
];

export function StormGallery() {
  const [index, setIndex] = useState(0);
  const storm = storms[index];
  const step = (by: number) => setIndex(current => (current + by + storms.length) % storms.length);

  return (
    <figure className="sw-radar" aria-label="Archived radar views">
      <div key={storm.image} className="sw-scan" data-view={storm.image}
        style={{ backgroundImage: `url(/products/stormslicer/${storm.image}.webp)` }} />
      <figcaption>
        <span className="mono" aria-live="polite" aria-atomic="true">{storm.name} <span>{storm.site} · {storm.date}</span></span>
        <button type="button" aria-label="Previous radar view" onClick={() => step(-1)}><ChevronLeft size={18} /></button>
        <button type="button" aria-label="Next radar view" onClick={() => step(1)}><ChevronRight size={18} /></button>
      </figcaption>
    </figure>
  );
}

// Display prices in USD cents. The portal verifies the quote independently at checkout.
const monthly = 999;
const annual = 9900;
const plans = [
  { id: 'desktop', title: 'Desktop license', cents: 4900, period: 'once', seats: 1, icon: Monitor },
  { id: 'monthly', title: 'Web Monthly', cents: monthly, period: 'month', seats: 1, icon: CalendarDays },
  { id: 'annual', title: 'Web Annual', cents: annual, period: 'year', seats: 1, icon: CalendarRange },
  { id: 'office', title: 'Office Annual', cents: 39900, period: 'year', seats: 5, icon: Users },
] as const;
type Plan = typeof plans[number];
type PickerProps = {
  beta: string;
  sandbox?: { account: string; instructions: string; button: string };
};

function usd(cents: number) {
  return '$' + (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2);
}

function PlanCard({ plan, beta, sandbox }: PickerProps & { plan: Plan }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { id, title, cents, period, seats, icon: Icon } = plan;
  const desktop = id === 'desktop';
  const users = seats === 1 ? '1 named user' : `${seats} named users`;
  const office = id === 'office';
  const interest = beta + encodeURIComponent(`\n\nI’m interested in the ${title} option.`);
  const features = desktop
    ? ['Permanent key for 1 computer', 'Activate online once']
    : [users, 'Web and desktop access', period === 'month' ? 'Renews monthly' : 'Renews annually'];

  return (
    <article className="sw-plan" data-plan={id}>
      <h3><Icon size={25} strokeWidth={1.6} aria-hidden="true" />{title}</h3>
      {id === 'annual' && <span className="sw-saving">Save {usd(12 * monthly - annual)}<span className="sr-only"> over 12 monthly payments</span></span>}
      <p className="sw-price"><strong>{usd(cents)}</strong> {desktop ? 'one-time' : `/ ${period}`}</p>
      <ul>
        {features.map(label => <li key={label}><Check size={17} aria-hidden="true" />{label}</li>)}
        {desktop && <li><Minus size={17} aria-hidden="true" />No browser access</li>}
      </ul>
      <button type="button" className="button sw-select" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        {office ? 'Choose Office' : `Choose ${id}`} <Arrow />
      </button>

      <dialog className="sw-review" aria-labelledby={`review-${id}`} aria-describedby={`access-${id}`} closedby="any" ref={dialog}>
        <div className="sw-review-header">
          <p className="eyebrow"><span className="red-square" />Order preview</p>
          <button type="button" aria-label="Close order preview" onClick={() => dialog.current?.close()}><X size={21} /></button>
        </div>
        <h2 id={`review-${id}`}>{title}</h2>
        <p id={`access-${id}`}>{desktop
          ? 'Permanent key for one computer. Activate online once. Browser access requires a subscription.'
          : `Web and desktop access · ${users}`}</p>
        <p>Mobile apps sold separately.</p>
        <div className="sw-total"><span>Subtotal before tax</span><strong>{usd(cents)} USD</strong></div>
        {desktop
          ? <p>Pay once. To move the license, check it out on your old computer before activating the key on your new one.</p>
          : <p>Renews at {usd(cents)} per {period} plus applicable tax until canceled.</p>}
        {office && <p>The billing contact only needs a seat if they use the radar.</p>}
        <div className="sw-beta">
          {sandbox ? <>
            <p>{sandbox.instructions}</p>
            <a className="button button-red" href={`${sandbox.account}?plan=${id}`}>{sandbox.button} <Arrow /></a>
            <a className="text-link" href={interest}>Join the beta <Arrow diagonal /></a>
          </> : <>
            <p>Purchases aren’t open yet. Join the beta to try Stormslicer Radar.</p>
            <a className="button button-red" href={interest}>Join the beta <Arrow diagonal /></a>
          </>}
        </div>
      </dialog>
    </article>
  );
}

export function PlanPicker(props: PickerProps) {
  return <div className="sw-options">{plans.map(plan => <PlanCard key={plan.id} plan={plan} {...props} />)}</div>;
}
