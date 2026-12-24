import type { Metadata } from 'next';
import { Certificates } from '@/components/registrations/Certificates';
import { siteConfig } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Registrations',
  description: `Business registrations and certificates of ${siteConfig.fullName}.`,
};

/** Changes made in the admin show right away; this is the fallback, in seconds. */
export const revalidate = 300;

export default function RegistrationsPage() {
  return (
    <div className="page container">
      <span className="eyebrow">About {siteConfig.name}</span>
      <h1 className="heading-1">Our registrations</h1>
      <p className="lead">These are the business registrations and certificates of {siteConfig.fullName}.</p>
      <Certificates />
    </div>
  );
}
