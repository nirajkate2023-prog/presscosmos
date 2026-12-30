export type Faq = { q: string; a: string };
export const HOME_FAQS: Faq[] = [
  { q: 'What is Press Cosmos?', a: 'Press Cosmos is a press release publishing website. Companies create an account, submit an announcement, and an editor reviews it. Approved releases get a permanent public page that search engines and AI assistants can read.' },
  { q: 'Who can publish a press release?', a: 'Any company, organisation or agency in the world with real news to share. You need an account with a confirmed email address, and every release needs a named media contact.' },
  { q: 'Will my release appear on Google or in AI answers?', a: 'Each release is built so Google, Bing and AI assistants can find and understand it: clean text, structured data, a sitemap and feeds. Those companies decide what they show, so nobody can honestly guarantee a position.' },
  { q: 'Do links in a release improve my search ranking?', a: 'No. Links in releases are marked as sponsored, which is what Google asks for when publishing is paid. They bring readers to your website, not ranking credit.' },
];
export const FAQS: { group: string; items: Faq[] }[] = [
  { group: 'About Press Cosmos', items: HOME_FAQS },
  { group: 'Accounts and verification', items: [
    { q: 'Why do I have to confirm my email?', a: 'It proves the address belongs to you and keeps fake accounts away from the newsroom. You cannot log in until you open the link we send. Temporary email addresses are not accepted.' },
    { q: 'The confirmation email did not arrive. What now?', a: 'Check your spam folder first. Then log in with your email and password: if the address is still unconfirmed, a new link is sent automatically.' },
    { q: 'Can an agency submit for several clients?', a: 'Yes. Enter the client as the company on each release. The client’s name, not the agency’s, appears on the page and gets its own newsroom.' },
  ]},
  { group: 'Submitting and review', items: [
    { q: 'What happens after I submit?', a: 'An editor checks that the news is real, readable and within our guidelines. We then publish it, ask you for changes, or explain why we cannot accept it. You get an email each time.' },
    { q: 'Which languages can I publish in?', a: 'You can choose from 25 languages, including right-to-left scripts such as Arabic, Hebrew and Urdu. We publish the text you supply and do not translate it.' },
    { q: 'Can I change a release after it is published?', a: 'Contact us with the correction. We fix factual errors and typing mistakes on the live page, so the web address stays the same.' },
    { q: 'What do you reject?', a: 'Adverts with no news, claims without evidence, content about private individuals, hate, illegal products, and anything pretending to come from another organisation. The editorial guidelines give the full list.' },
  ]},
  { group: 'Payment', items: [
    { q: 'When do I pay?', a: 'You choose a plan when you submit. After review we send payment details to your account email, and the release goes live once payment is confirmed.' },
    { q: 'Do I pay if my release is not accepted?', a: 'No. If we cannot publish it, you owe nothing, and anything already paid for that release is returned.' },
    { q: 'Do I need a subscription?', a: 'No. Standard and Featured are paid per release. The Newsroom pack covers ten releases with one payment.' },
  ]},
];
