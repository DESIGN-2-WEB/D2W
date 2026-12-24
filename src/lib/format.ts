import { siteConfig } from './config';

const dateFormatter = new Intl.DateTimeFormat(siteConfig.locale, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}
