import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactLink } from '@/components/layout/ContactLink';

export const metadata: Metadata = { title: 'Privacy policy' };

export default function PrivacyPage() {
  return (
    <div className="page container">
      <article className="prose">
        <h1 className="heading-1">Privacy policy</h1>
        <p className="updated">Last updated: December 2026</p>

        <h2>What we collect</h2>
        <p>
          When you use the contact form, we save your name, your email address and your message. We don’t ask for
          anything else, and we don’t collect information about you in the background.
        </p>

        <h2>How we use it</h2>
        <p>
          We use it to reply to you, prepare a quote, and run your project if you choose to work with us. We don’t sell
          your personal data.
        </p>

        <h2>Who else sees it</h2>
        <p>
          The companies that host this website and its database store the information for us. They may use it only
          to provide that service.
        </p>

        <h2>How we keep it safe</h2>
        <p>
          Messages can be read only by our signed-in staff. We take reasonable steps to protect them from loss,
          misuse and access by anyone else.
        </p>

        <h2>Cookies</h2>
        <p>Our <Link href="/cookies">cookies page</Link> lists what this site stores in your browser.</p>

        <h2>Your choices</h2>
        <p>
          You can ask us at any time to show, correct or delete the information we hold about you. Email <ContactLink />.
        </p>
      </article>
    </div>
  );
}
