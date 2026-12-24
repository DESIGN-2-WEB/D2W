import { siteConfig } from '@/lib/config';

/** The site's contact email as a link. */
export function ContactLink() {
  const { contactEmail } = siteConfig;
  return <a href={`mailto:${contactEmail}`}>{contactEmail}</a>;
}
