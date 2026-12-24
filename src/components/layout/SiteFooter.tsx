import Image from 'next/image';
import Link from 'next/link';
import { CookieSettingsButton } from '@/components/consent/CookieSettingsButton';
import { siteConfig } from '@/lib/config';
import { SERVICES } from '@/lib/services';
import { ContactLink } from './ContactLink';

const COLUMNS = [
  { title: 'What we build', links: SERVICES.map(({ id, title }) => ({ href: `/services#${id}`, label: title })) },
  {
    title: 'Company',
    links: [
      { href: '/catalog', label: 'Catalog' },
      { href: '/about', label: 'About us' },
      { href: '/registrations', label: 'Registrations' },
      { href: '/faq', label: 'FAQ' },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/privacy', label: 'Privacy policy' },
      { href: '/terms', label: 'Terms of service' },
      { href: '/cookies', label: 'Cookies' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-about">
            <Link href="/" className="brand">
              <Image src={siteConfig.logo} alt="" width={40} height={40} />
              <span>{siteConfig.fullName}</span>
            </Link>
            <p>Custom software, designed and built for your business.</p>
          </div>
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h2>{column.title}</h2>
              <ul>
                {column.links.map((link) => (
                  <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
                ))}
                {column.title === 'Legal' && <li><CookieSettingsButton /></li>}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {siteConfig.fullName}. All rights reserved.</span>
          <ContactLink />
        </div>
      </div>
    </footer>
  );
}
