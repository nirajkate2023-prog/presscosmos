import type { Metadata } from 'next';
import Link from 'next/link';
import { Cta, PageHead } from '@/components/ui';
export const metadata: Metadata = { title: 'About Press Cosmos', description: 'Press Cosmos is a press release publishing website open to companies in every country, with an editor reviewing each release.', alternates: { canonical: '/about' } };
export default () => <main><PageHead title="Company news should be easy to publish and easy to trust" lead="Press Cosmos is a press release publishing website for companies in every country and industry." trail={[['About', '/about']]} />
  <div className="sheet"><div className="wrap"><div className="prose cols">
    <h2>What we do</h2><p>Companies send us their announcements. An editor reviews each one, and the accepted releases get a permanent page that anyone can read for free.</p>
    <h2>Why we review everything</h2><p>Readers, journalists and AI assistants all rely on being able to tell real news from noise. Every account confirms its email address, every release names a contact, and every page says who supplied it.</p>
    <h2>What we will not promise</h2><p>We do not sell rankings, guaranteed coverage or links that manipulate search results. We build pages that are clear, fast and correctly labelled, and we say plainly that releases are paid content.</p>
    <h2>Who pays</h2><p>Companies pay to publish. Reading is free, and there are no advertising trackers on the site.</p>
    <p><Link href="/editorial-guidelines">Read our editorial guidelines</Link></p>
  </div></div></div><Cta /></main>;
