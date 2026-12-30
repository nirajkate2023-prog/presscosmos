import Link from 'next/link';
export const metadata = { title: 'Page not found' };
export default () => <main className="wrap section stack" style={{ justifyItems: 'start', minHeight: '60vh', alignContent: 'center' }}><h1>This page is out of orbit</h1><p className="lead">The address may have changed, or the release may have been taken down.</p><div className="row"><Link className="btn" href="/news">Search the news</Link><Link className="btn ghost" href="/">Go to the home page</Link></div></main>;
