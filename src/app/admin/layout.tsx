import type { Metadata } from 'next';
import { siteConfig } from '@/lib/config';
import '@/styles/admin.css';

export const metadata: Metadata = {
  title: { default: 'Admin', template: `%s | ${siteConfig.name} Admin` },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
