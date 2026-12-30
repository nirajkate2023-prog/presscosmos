import type { Metadata } from 'next';
import { Cta, FaqList, JsonLd, PageHead, faqLd } from '@/components/ui';
import { FAQS } from '@/content/faqs';
export const metadata: Metadata = { title: 'Questions and answers', description: 'How accounts, review, payment and search visibility work on Press Cosmos.', alternates: { canonical: '/faq' } };
export default () => <main><PageHead title="Questions and answers" lead="Short answers about accounts, review, payment and visibility." trail={[['Questions and answers', '/faq']]} /><div className="wrap section tight stack" style={{ gap: 'clamp(2.5rem, 5vw, 4rem)' }}>{FAQS.map((g) => <section key={g.group} className="aside-head"><h2 style={{ fontSize: '1.7rem' }}>{g.group}</h2><FaqList items={g.items} /></section>)}</div><Cta /><JsonLd data={faqLd(FAQS.flatMap((g) => g.items))} /></main>;
