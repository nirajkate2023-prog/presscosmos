'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="wrap section stack" style={{ justifyItems: 'start', minHeight: '60vh', alignContent: 'center' }}><h1>Something went wrong</h1><p className="lead">The page could not load. Try again, and contact us if it keeps happening.</p><button className="btn" onClick={reset}>Try again</button></main>;
}
