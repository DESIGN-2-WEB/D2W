import type { Metadata } from 'next';
import { ContactLink } from '@/components/layout/ContactLink';
import { siteConfig } from '@/lib/config';

export const metadata: Metadata = { title: 'Terms of service' };

export default function TermsPage() {
  return (
    <div className="page container">
      <article className="prose">
        <h1 className="heading-1">Terms of service</h1>
        <p className="updated">Last updated: December 2026</p>

        <h2>Using this website</h2>
        <p>By using this website you accept these terms. If you don’t agree with them, please don’t use the site.</p>

        <h2>Quotes and projects</h2>
        <p>
          Quotes are free. Nothing on this website is a binding offer. A project starts once we have both agreed in
          writing what will be built, what it costs and when it’s due, and that agreement covers the project.
        </p>

        <h2>Time estimates</h2>
        <p>
          Times shown on this website, such as {siteConfig.policies.projectTimeline}, are typical, not guaranteed.
          Your quote gives the estimate for your project.
        </p>

        <h2>Content on this site</h2>
        <p>
          The text, designs and logo on this website belong to {siteConfig.fullName}. Please ask before reusing them.
        </p>

        <h2>Changes</h2>
        <p>We may update this website and these terms. The date at the top shows when they last changed.</p>

        <h2>Contact</h2>
        <p>Questions about these terms? Email <ContactLink />.</p>
      </article>
    </div>
  );
}
