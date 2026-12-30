'use client';
import { useEffect, useRef, useState } from 'react';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const HUB: [number, number] = [18.52, 73.86];
const CITIES: [number, number][] = [[40.7, -74], [51.5, -0.1], [35.7, 139.7], [-23.5, -46.6], [-33.9, 151.2], [1.35, 103.8], [25.2, 55.3], [-1.3, 36.8], [52.5, 13.4], [37.8, -122.4]];

/** A still picture first, then a live 3D globe that stops drawing while it is off screen. */
export function Globe() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = box.current!; const cv = canvas.current!;
    let globe: { update: (s: object) => void; destroy: () => void } | undefined;
    let raf = 0; let dead = false; let visible = true; let phi = 3.3; let t = 0; let last = 0;
    const calm = still();
    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden || !globe) return;
      // 30 frames a second is smooth at this speed and halves the work on phones.
      if (now - last > 32) {
        const dt = last ? Math.min(now - last, 100) : 32; last = now;
        phi += dt * 0.00009; t = (t + dt * 0.00022) % 1.35;
        globe.update({ phi, arcs: arcs(t) });
      }
      raf = requestAnimationFrame(frame);
    };
    const arcs = (p: number) => CITIES.map((to, i) => {
      const k = (p + i * 0.135) % 1.35;
      return { from: HUB, to, progress: [Math.max(0, Math.min(1, k - 0.35)), Math.min(1, k)] as [number, number] };
    });
    const wake = () => { if (!calm && !raf && globe) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
    const start = async () => {
      try {
        const { default: createGlobe } = await import('cobe');
        if (dead) return;
        const size = Math.min(el.offsetWidth, 780); const dpr = Math.min(devicePixelRatio || 1, 1.5);
        globe = createGlobe(cv, {
          width: size, height: size, devicePixelRatio: dpr, phi, theta: 0.22, dark: 1, diffuse: 1.5,
          mapSamples: innerWidth < 860 ? 9000 : 16000, mapBrightness: 5.5, baseColor: [0.32, 0.36, 0.5], markerColor: [1, 0.48, 0.24], glowColor: [0.42, 0.2, 0.14],
          markers: [HUB, ...CITIES].map((location) => ({ location, size: 0.035 })), arcs: arcs(calm ? 1 : 0), arcColor: [1, 0.55, 0.32], arcWidth: 0.5, arcHeight: 0.28,
        });
        el.classList.add('on'); io.observe(el); wake();
      } catch { /* The still picture stays in place when WebGL is unavailable. */ }
    };
    document.addEventListener('visibilitychange', wake);
    // The still picture shows first. The live globe takes over on the first sign of a visitor,
    // or after a few seconds on larger screens, so it never delays loading.
    const wakeups = ['pointermove', 'pointerdown', 'touchstart', 'scroll', 'keydown'] as const;
    let begun = false;
    const go = () => { if (begun) return; begun = true; off(); void start(); };
    const off = () => wakeups.forEach((n) => removeEventListener(n, go));
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (!calm) {
      wakeups.forEach((n) => addEventListener(n, go, { passive: true }));
      if (innerWidth >= 860) timer = setTimeout(go, 5000);
    }
    return () => {
      dead = true; cancelAnimationFrame(raf); clearTimeout(timer); off();
      document.removeEventListener('visibilitychange', wake); io.disconnect(); globe?.destroy(); el.classList.remove('on');
    };
  }, []);
  return <div className="globe" ref={box} aria-hidden="true"><img src="/globe.webp" alt="" width={690} height={690} fetchPriority="low" /><canvas ref={canvas} /></div>;
}

export function Rotating({ words }: { words: string[] }) {
  const [i, set] = useState(0);
  useEffect(() => {
    if (still()) return;
    const id = setInterval(() => { if (!document.hidden) set((n) => (n + 1) % words.length); }, 2600);
    return () => clearInterval(id);
  }, [words.length]);
  return <span className="rotate"><span className="sr">company</span><span aria-hidden="true" key={i} className={i ? 'in' : ''}>{words[i]}</span></span>;
}

export function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLElement>(null);
  const [n, set] = useState(to);
  useEffect(() => {
    if (still()) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => { const p = Math.min(1, (t - t0) / 1300); set(Math.round(to * (1 - (1 - p) ** 4))); if (p < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(ref.current!);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <b ref={ref}><span aria-hidden="true">{n.toLocaleString('en')}</span><span className="sr">{to.toLocaleString('en')}</span></b>;
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&';
const COLS = 16; const ROWS = 4;
/** Breaks a headline into rows of fixed length, like a station departure board. */
function layOut(text: string) {
  const rows: string[] = ['']; let cut = false;
  for (const w of text.toUpperCase().split(/\s+/)) {
    const word = w.slice(0, COLS); const last = rows[rows.length - 1];
    if (!last) rows[rows.length - 1] = word;
    else if (last.length + 1 + word.length <= COLS) rows[rows.length - 1] = `${last} ${word}`;
    else if (rows.length < ROWS) rows.push(word);
    else { cut = true; break; }
  }
  if (cut) rows[ROWS - 1] = `${rows[ROWS - 1].slice(0, COLS - 3)}...`;
  while (rows.length < ROWS) rows.push('');
  return rows.map((r) => r.padEnd(COLS)).join('');
}
/** Split flap board. Decorative: the same words are also plain text elsewhere on the page. */
export function FlapBoard({ lines }: { lines: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (still() || lines.length < 2) return;
    const cells = [...ref.current!.children] as HTMLElement[];
    let at = 0; let seen = false; let hold: ReturnType<typeof setTimeout> | undefined; let tick: ReturnType<typeof setInterval> | undefined;
    const flip = () => {
      if (!seen || document.hidden) { hold = setTimeout(flip, 1500); return; }
      at = (at + 1) % lines.length; const goal = layOut(lines[at]); let n = 0;
      tick = setInterval(() => {
        n += 1; let busy = false;
        cells.forEach((c, i) => {
          const stop = 3 + (i % COLS) * 0.7 + Math.floor(i / COLS) * 2;
          if (c.textContent === goal[i] && n > stop) return;
          if (n >= stop) { c.textContent = goal[i]; c.animate([{ transform: 'rotateX(-80deg)' }, { transform: 'none' }], 160); }
          else { busy = true; if (c.textContent !== ' ' || goal[i] !== ' ') c.textContent = GLYPHS[(i * 7 + n * 5) % GLYPHS.length]; }
        });
        if (!busy) { clearInterval(tick); hold = setTimeout(flip, 3800); }
      }, 55);
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }); io.observe(ref.current!);
    hold = setTimeout(flip, 2500);
    return () => { io.disconnect(); clearTimeout(hold); clearInterval(tick); };
  }, [lines]);
  return <div className="flap" ref={ref} aria-hidden="true">{[...layOut(lines[0])].map((c, i) => <span key={i}>{c}</span>)}</div>;
}

/** One listener moves the light on every spotlight card. */
export function Spotlight() {
  useEffect(() => {
    if (!matchMedia('(hover: hover)').matches) return;
    const move = (e: PointerEvent) => {
      const c = (e.target as Element).closest?.<HTMLElement>('.spot'); if (!c) return;
      const b = c.getBoundingClientRect();
      c.style.setProperty('--x', `${e.clientX - b.left}px`); c.style.setProperty('--y', `${e.clientY - b.top}px`);
    };
    document.addEventListener('pointermove', move, { passive: true });
    return () => document.removeEventListener('pointermove', move);
  }, []);
  return null;
}

/** Counts one view per browser tab. */
export function ViewPing({ id }: { id: string }) {
  useEffect(() => {
    const k = `v${id}`;
    try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch { return; }
    navigator.sendBeacon?.(`/api/view/${id}`);
  }, [id]);
  return null;
}
