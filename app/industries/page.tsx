import type { Metadata } from 'next';
import { IndustryBento } from '@/components/sections';
import { Cta, PageHead } from '@/components/ui';
export const metadata: Metadata = { title: 'Press releases by industry', description: 'Find press releases and writing advice for technology, healthcare, education, finance, real estate and more.', alternates: { canonical: '/industries' } };
export default () => <main><PageHead title="Press releases by industry" lead="Choose an industry to read its latest news and see what editors look for in a release." trail={[['Industries', '/industries']]} /><div className="wrap section tight"><IndustryBento full /></div><Cta /></main>;
