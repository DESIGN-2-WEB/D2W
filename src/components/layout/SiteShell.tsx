import { CookieConsent } from '@/components/consent/CookieConsent';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import '@/styles/layout.css';
import '@/styles/home.css';
import '@/styles/pages.css';

/** Header, footer and cookie notice around every public page. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-shell">
      <a href="#main" className="skip-link">Skip to content</a>
      <SiteHeader />
      <main id="main" className="site-main" tabIndex={-1}>{children}</main>
      <SiteFooter />
      <CookieConsent />
    </div>
  );
}
