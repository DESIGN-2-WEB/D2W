import type { Metadata } from 'next';
import { ContactForm } from '@/components/contact/ContactForm';
import { ContactLink } from '@/components/layout/ContactLink';
import { siteConfig } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Contact us',
  description: `Tell us what you need, and ${siteConfig.fullName} will reply with next steps and a free quote.`,
};

export default function ContactPage() {
  return (
    <div className="page container contact-layout">
      <div className="prose">
        <span className="eyebrow">Contact</span>
        <h1 className="heading-1">Let’s talk</h1>
        <p className="lead">We reply in {siteConfig.policies.replyTime}. The quote is free.</p>
        <h2>Helpful things to mention</h2>
        <ul>
          <li>What your business does</li>
          <li>What you write down or track today, and where</li>
          <li>What goes wrong or takes too long</li>
          <li>How many people would use it</li>
          <li>For a wedding invitation: the names, date and venue</li>
        </ul>
        <p className="contact-email">Want to send photos or files? Email <ContactLink />.</p>
      </div>
      <ContactForm />
    </div>
  );
}
