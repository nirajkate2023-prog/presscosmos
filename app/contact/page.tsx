import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactForm } from '@/components/contact-form';
import { PageHead } from '@/components/ui';
export const metadata: Metadata = { title: 'Contact', description: 'Ask about publishing a press release, payment, corrections or privacy.', alternates: { canonical: '/contact' } };
export default () => <main><PageHead title="Contact us" lead="Questions, corrections and complaints all reach the same team." trail={[['Contact', '/contact']]} /><div className="wrap section tight with-side"><ContactForm /><aside><section className="panel"><h2 style={{ fontSize: '1.15rem' }}>Reporting a release?</h2><p className="muted">Include its web address and tell us what is wrong. Reports from people named in a release come first.</p></section><section className="panel"><h2 style={{ fontSize: '1.15rem' }}>Quick answers</h2><p className="muted">Accounts, review and payment are covered in our <Link href="/faq">questions and answers</Link>.</p></section></aside></div></main>;
