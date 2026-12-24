import { ArrowRight, Check } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { TiltCard } from '@/components/home/TiltCard';
import { siteConfig } from '@/lib/config';
import { SERVICES } from '@/lib/services';

export const metadata: Metadata = {
  title: 'What we build',
  description: `Billing and POS, hotel management, CRM, orders, bookings, stock, websites and online wedding invitations, custom-built by ${siteConfig.fullName}.`,
};

export default function ServicesPage() {
  return (
    <div className="page container">
      <span className="eyebrow">Custom software</span>
      <h1 className="heading-1">Software built around your business</h1>
      <p className="lead">
        We do seven kinds of work. If you need something else, tell us about it. Most projects launch
        in {siteConfig.policies.projectTimeline}.
      </p>
      <div className="services-grid">
        {SERVICES.map(({ id, icon: Icon, title, text, includes }) => (
          <TiltCard key={id} id={id} className="service-card">
            <Icon size={30} aria-hidden="true" />
            <h2>{title}</h2>
            <p>{text}</p>
            <ul className="perks">
              {includes.map((item) => <li key={item}><Check size={16} aria-hidden="true" /> {item}</li>)}
            </ul>
          </TiltCard>
        ))}
      </div>
      <Link href="/contact" className="btn btn-primary btn-lg">
        Get a free quote <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </div>
  );
}
