export const metadata = { title: 'Dashboard', robots: { index: false } };
export const dynamic = 'force-dynamic';
export default ({ children }: { children: React.ReactNode }) => <main className="wrap app">{children}</main>;
