import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '@/lib/config';

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'How long custom software takes, how quotes work, and what we need from you to start.',
};

const FAQS = [
  {
    q: 'What does it cost?',
    a: 'It depends on how many screens you need and what they have to do, so we quote each project separately. The quote is free.',
  },
  {
    q: 'How long does it take?',
    a: `Most projects take ${siteConfig.policies.projectTimeline} from our first talk to launch. Bigger systems take longer, and we’ll tell you that at the start.`,
  },
  {
    q: 'What do you need from me to start?',
    a: 'We need a description of how you do the work today. Photos of your notebook or a copy of your spreadsheet help a lot. You don’t need a written specification.',
  },
  {
    q: 'Will it work on my phone?',
    a: 'Yes. Everything we build runs in the browser on phones, tablets and computers.',
  },
  {
    q: 'Can you use the data I already have?',
    a: 'Usually, yes. If it’s in a spreadsheet, we can import it. If it’s on paper, we’ll work out together what’s worth typing in.',
  },
  {
    q: 'Do you build ordinary websites too?',
    a: 'Yes, including portfolios and online stores. You’ll be able to change the text and photos yourself.',
  },
  {
    q: 'How does an online wedding invitation work?',
    a: 'You get one link to share on WhatsApp. It opens your invitation with the date, the venue, a map and your photos, and guests can tell you if they’re coming.',
  },
];

export default function FaqPage() {
  return (
    <div className="page container">
      <span className="eyebrow">Help</span>
      <h1 className="heading-1">Frequently asked questions</h1>
      <div className="faq-list">
        {FAQS.map(({ q, a }) => (
          <details key={q} className="faq-item" name="faq">
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
      <p className="page-next">Still have questions? <Link href="/contact">Contact us</Link></p>
    </div>
  );
}
