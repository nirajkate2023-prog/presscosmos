export type Doc = { slug: string; title: string; summary: string; html: string };
export const DOCS: Doc[] = [
  { slug: 'editorial-guidelines', title: 'Editorial guidelines', summary: 'What we publish, what we turn down, and how an editor decides.', html: `
<h2>What we look for</h2><p>A press release announces something that happened or will happen. An editor should be able to answer five questions from the first two paragraphs: who, what, when, where and why it matters.</p>
<ul><li>A factual headline without all-capitals or exclamation marks.</li><li>At least 150 words of original text.</li><li>A named company and a media contact who can answer questions.</li><li>A source for every statistic, award and comparison.</li><li>Images you own or are licensed to use.</li></ul>
<h2>What we do not publish</h2><ul><li>Adverts, coupons or sales pages with no news.</li><li>Content that impersonates a person or organisation, or invents quotations.</li><li>Unproven medical claims or promises of financial return.</li><li>Hate, harassment, sexual content, or details about private individuals.</li><li>Illegal goods or services.</li><li>Large batches of near-identical text made to influence search rankings.</li></ul>
<h2>Links</h2><p>Links should help the reader. All links in releases carry the “sponsored” and “nofollow” attributes.</p>
<h2>Use of AI writing tools</h2><p>You may use them. You remain responsible for every fact, and quotations must have been approved by the person quoted.</p>
<h2>Corrections</h2><p>If something on a release is wrong, tell us through the contact page with the link and the correct information. Reports from people named in a release are looked at first.</p>` },
  { slug: 'privacy', title: 'Privacy policy', summary: 'What information we collect, why, and the choices you have.', html: `
<h2>What we collect</h2><ul><li><strong>Account details:</strong> name, email, company, website, country and an encrypted form of your password.</li><li><strong>Releases:</strong> everything you enter, including media contact details. These become public when a release is published.</li><li><strong>Messages</strong> you send through the contact form.</li><li><strong>Security records:</strong> IP address and browser type for login sessions and to limit abuse.</li></ul>
<h2>How we use it</h2><p>To run your account, review and publish releases, reply to you, and keep the site secure. We do not sell personal information and we do not run advertising trackers.</p>
<h2>Cookies</h2><p>We use one essential cookie that keeps you logged in. There are no analytics or advertising cookies.</p>
<h2>Who processes it</h2><p>Our hosting, database and email providers handle information on our behalf so the service can run.</p>
<h2>How long we keep it</h2><p>Account information stays while your account is open. Published releases are part of the public record and stay online unless they are taken down.</p>
<h2>Your choices</h2><p>You can ask for a copy, a correction or deletion of your personal information through the contact page. Depending on where you live, laws such as the GDPR or India’s Digital Personal Data Protection Act give you further rights.</p>` },
  { slug: 'terms', title: 'Terms of service', summary: 'The agreement between you and Press Cosmos when you use this website.', html: `
<h2>Your account</h2><p>Give accurate information, keep your password private, and only submit releases for organisations you are allowed to represent.</p>
<h2>Your content</h2><p>You keep ownership of what you submit. You give Press Cosmos permission to edit it for format and clarity, publish it worldwide, and include it in feeds, search results and social previews.</p><p>You confirm that the content is accurate, lawful and does not infringe anyone’s rights. You are responsible for claims that arise from it.</p>
<h2>Review</h2><p>We may decline, edit, label or remove any release that does not meet the editorial guidelines. Publication is not an endorsement.</p>
<h2>No guarantee of coverage</h2><p>We publish your release on Press Cosmos and make it available to search engines, AI assistants and feed readers. We do not guarantee rankings, traffic, news coverage or AI citations.</p>
<h2>Payment</h2><p>Prices are shown in US dollars on the pricing page. Taxes may be added where the law requires. See the refund policy for when money is returned.</p>
<h2>Liability</h2><p>The service is provided as available. To the extent the law allows, our liability for a release is limited to the amount paid for it.</p>
<h2>Changes</h2><p>If we change these terms in a way that affects you, we will say so on this page before the change applies.</p>` },
  { slug: 'refunds', title: 'Refund policy', summary: 'When you get your money back.', html: `
<h2>Full refund</h2><ul><li>We decide not to publish your release.</li><li>You withdraw a release before it is published.</li><li>You were charged twice for the same release.</li></ul>
<h2>No refund</h2><ul><li>The release has been published.</li><li>We removed a published release because it broke the editorial guidelines.</li></ul>
<h2>Newsroom packs</h2><p>If no release from a pack has been published, you can cancel it for a full refund. After that, unused releases stay available in your account.</p>
<h2>How to ask</h2><p>Use the contact page, choose “Payment”, and include the release title. Refunds go back to the original payment method.</p>` },
];
