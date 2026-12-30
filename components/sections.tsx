import Link from 'next/link';
import type { CSSProperties } from 'react';
import { INDUSTRIES } from '@/content/industries';
import { PLANS } from '@/lib/site';

const ENDS = ['Search engines', 'AI assistants', 'News and RSS readers', 'Journalists', 'Your own newsroom'];
export function Beams() {
  return (
    <div className="beams fade">
      <svg viewBox="0 0 600 420" role="img" aria-label="One release reaches search engines, AI assistants, news and RSS readers, journalists and your own newsroom.">
        {ENDS.map((_, i) => {
          const d = `M150 210 C 270 210, 260 ${42 + i * 84}, 382 ${42 + i * 84}`;
          return <g key={i}><path className="wire" d={d} /><path className="pulse" d={d} pathLength={100} style={{ animationDelay: `${i * -0.68}s` } as CSSProperties} /></g>;
        })}
        <g className="src"><rect x="6" y="122" width="146" height="176" rx="10" /><text x="26" y="156">Your release</text>
          {[176, 194, 212, 230, 248, 266].map((y, i) => <rect key={y} className="ln" x="26" y={y} width={[104, 96, 106, 88, 102, 54][i]} height="6" rx="3" />)}</g>
        {ENDS.map((t, i) => <g key={t}><rect x="382" y={18 + i * 84} width="212" height="48" rx="10" /><text x="402" y={47 + i * 84}>{t}</text></g>)}
      </svg>
    </div>
  );
}

export function IndustryBento({ full }: { full?: boolean }) {
  return (
    <ul className={`bento${full ? ' full' : ' pop'}`}>
      {INDUSTRIES.map((i) => <li key={i.slug}><Link href={`/industry/${i.slug}`} className="spot"><h3>{i.name}</h3><span className="muted small">{i.angles.slice(0, 2).join(', ')}</span></Link></li>)}
    </ul>
  );
}

export const STEPS: [string, string][] = [
  ['Create a verified account', 'Sign up and confirm your email address. You cannot log in until it is confirmed.'],
  ['Write or paste your release', 'The form saves your draft at every step, so you can finish later.'],
  ['An editor reviews it', 'We check sources, clarity and our guidelines, and email you if something needs to change.'],
  ['It goes live', 'After payment, your release gets its own page and appears in your industry, the feeds and the sitemap.'],
];
export const Steps = () => <ol className="steps">{STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>;

export function Plans() {
  return (
    <div className="plans">
      {PLANS.map((p) => {
        const card = (
          <div className="plan spot" key={p.id}>
            <div className="stack" style={{ gap: '.4rem' }}><h3>{p.name}</h3><p className="muted">{p.line}</p></div>
            <p className="price">${p.price}<small>{p.unit}</small></p>
            <ul className="ticks">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <Link className={`btn${p.best ? '' : ' ghost'}`} href={`/submit?plan=${p.id}`} prefetch={false}>Choose {p.name}</Link>
          </div>);
        return p.best ? <div className="glow" key={p.id}>{card}</div> : card;
      })}
    </div>
  );
}
