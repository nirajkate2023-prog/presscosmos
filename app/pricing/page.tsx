import type { Metadata } from 'next';
import { Plans } from '@/components/sections';
import { FaqList, JsonLd, PageHead } from '@/components/ui';
import { FAQS } from '@/content/faqs';
import { abs, PLANS } from '@/lib/site';
const items = FAQS.find((f) => f.group === 'Payment')!.items;
export const metadata: Metadata = { title: 'Press release pricing', description: `Publish a press release from $${PLANS[0].price}. Pay only after an editor accepts it. No subscription.`, alternates: { canonical: '/pricing' } };
export default () => <main><PageHead title="Press release pricing" lead={`Publishing starts at $${PLANS[0].price} per release. You pay after an editor accepts it, and there is no subscription.`} trail={[['Pricing', '/pricing']]} />
  <div className="wrap section tight"><Plans /></div>
  <section className="wrap section narrow" style={{ paddingTop: 0 }}><div className="head"><h2>Payment questions</h2></div><FaqList items={items} /></section>
  <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Service', name: 'Press release publishing', provider: { '@id': `${abs('')}/#org` }, areaServed: 'Worldwide', offers: PLANS.map((p) => ({ '@type': 'Offer', name: p.name, price: p.price, priceCurrency: 'USD', description: `${p.line} ${p.unit}.`, url: abs('/pricing') })) }} /></main>;
