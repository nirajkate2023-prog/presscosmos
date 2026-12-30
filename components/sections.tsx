import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { Velocity } from '@/components/motion';
import { INDUSTRIES } from '@/content/industries';
import type { Card } from '@/lib/data';
import { PLANS } from '@/lib/site';

const ENDS = ['Search engines', 'AI assistants', 'News and RSS readers', 'Journalists', 'Your own newsroom'];
/** Two drawings of the same picture, so the labels stay readable on a phone. */
const WIDE = { cls: 'wide', box: '0 0 600 420', x0: 150, x1: 382, w: 212, h: 48, first: 42, gap: 84, mid: 210, pad: 20, card: [6, 122, 146, 176], bars: [104, 96, 106, 88, 102, 54], barX: 26, barY: 176, barGap: 18 };
const SLIM = { cls: 'slim', box: '0 0 350 310', x0: 106, x1: 160, w: 190, h: 46, first: 25, gap: 65, mid: 155, pad: 14, card: [0, 86, 108, 138], bars: [76, 66, 80, 60, 40], barX: 13, barY: 128, barGap: 18 };
export function Beams() {
  return (
    <div className="beams fade">
      {[WIDE, SLIM].map((g) => (
        <svg key={g.cls} className={g.cls} viewBox={g.box} role="img" aria-label="One release reaches search engines, AI assistants, news and RSS readers, journalists and your own newsroom.">
          {ENDS.map((_, i) => {
            const y = g.first + i * g.gap; const c = (g.x0 + g.x1) / 2; const d = `M${g.x0} ${g.mid} C ${c} ${g.mid}, ${c} ${y}, ${g.x1} ${y}`;
            return <g key={i}><path className="wire" d={d} /><path className="pulse" d={d} pathLength={100} style={{ animationDelay: `${i * -0.68}s` } as CSSProperties} /></g>;
          })}
          <g className="src"><rect x={g.card[0]} y={g.card[1]} width={g.card[2]} height={g.card[3]} rx="10" /><text x={g.barX} y={g.barY - 18}>Your release</text>
            {g.bars.map((w, i) => <rect key={i} className="ln" x={g.barX} y={g.barY + i * g.barGap} width={w} height="6" rx="3" />)}</g>
          {ENDS.map((t, i) => { const y = g.first + i * g.gap; return <g key={t}><rect x={g.x1} y={y - g.h / 2} width={g.w} height={g.h} rx="10" /><text x={g.x1 + g.pad} y={y + 5}>{t}</text></g>; })}
        </svg>
      ))}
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

/** Steps as cards that stack on top of each other while the page scrolls. */
export const StackSteps = ({ title, children }: { title?: string; children?: ReactNode }) => (
  <div className={`stacked${title ? '' : ' solo'}`}>
    {title && <div className="stacked-head"><h2>{title}</h2>{children}</div>}
    <ol>{STEPS.map(([t, d], i) => <li key={t} style={{ '--i': i } as CSSProperties}><span className="num" aria-hidden="true">{i + 1}</span><div><h3>{t}</h3><p>{d}</p></div></li>)}</ol>
  </div>
);

const words = (from: number) => [...INDUSTRIES.slice(from), ...INDUSTRIES.slice(0, from)].map((i) => i.word);
export const VelocityRows = () => <Velocity rows={[words(0), words(6)]} />;

const KINDS: [string, string][] = [
  ['Product launch', 'What is new, who it is for and when it is available'], ['Funding round', 'How much, from whom and what it pays for'], ['New appointment', 'Who is joining and what they will lead'],
  ['Partnership', 'What two companies will do together'], ['Event', 'Dates, place, speakers and how to attend'], ['Research', 'The main finding and how it was measured'],
  ['Award', 'Who gave it and what it recognises'], ['Expansion', 'New offices, stores, markets or routes'], ['Acquisition', 'Who is buying whom, and what changes'],
  ['Milestone', 'A figure worth reporting, with its source'], ['Campaign', 'The cause, the goal and how to help'], ['Company results', 'The period, the numbers and the outlook'],
];
/** A turning, curved wall of release pictures. Shows the kinds of news we publish until enough releases have an image. */
export function Dome({ rows }: { rows: Card[] }) {
  const pics = rows.filter((r) => r.image_id);
  if (pics.length < 6) return (
    <section className="wrap section" style={{ paddingTop: 0 }}>
      <div className="head-row fade"><h2>News worth announcing</h2><Link className="link" href="/blog">Read our guides</Link></div>
      <div className="dome kinds"><ul className="ring">{KINDS.map(([t, d], i) => (
        <li key={t} style={{ '--a': `${i * 30}deg`, '--tone': ['#a8491f', '#31508f', '#8f2f4f'][i % 3] } as CSSProperties}><div className="kind"><b>{t}</b><span>{d}</span></div></li>))}</ul></div>
    </section>
  );
  const panels = Array.from({ length: 12 }, (_, i) => pics[i % pics.length]);
  return (
    <section className="wrap section" style={{ paddingTop: 0 }}>
      <div className="head fade"><h2>News in pictures</h2></div>
      <div className="dome"><ul className="ring">{panels.map((r, i) => (
        <li key={i} style={{ '--a': `${i * 30}deg` } as CSSProperties} aria-hidden={i >= pics.length || undefined}>
          <Link href={`/news/${r.slug}`} prefetch={false} tabIndex={i >= pics.length ? -1 : undefined}><img src={`/media/${r.image_id}`} alt="" width={1200} height={675} loading="lazy" /><span>{r.title}</span></Link>
        </li>))}</ul></div>
    </section>
  );
}

export function Plans() {
  return (
    <div className="plans pop">
      {PLANS.map((p) => {
        const card = (
          <div className="plan spot" key={p.id}>
            <div className="plan-name"><h3>{p.name}</h3><p className="muted">{p.line}</p></div>
            <p className="price">${p.price}<small>{p.unit}</small></p>
            <ul className="ticks">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <Link className={`btn${p.best ? '' : ' ghost'}`} href={`/submit?plan=${p.id}`} prefetch={false}>Choose {p.name}</Link>
          </div>);
        return p.best ? <div className="glow" key={p.id}>{card}</div> : card;
      })}
    </div>
  );
}
