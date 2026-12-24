import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/config';

const PATHS = ['', '/services', '/catalog', '/about', '/registrations', '/faq', '/contact', '/privacy', '/cookies', '/terms'];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({ url: `${siteConfig.siteUrl}${path}` }));
}
