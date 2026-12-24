// Site-wide settings. Change these in one place instead of hunting through pages.
// Values that differ per deployment come from environment variables (see .env.example).

export const siteConfig = {
  name: 'D2W',
  fullName: 'Design 2 Web',
  tagline: 'Design today. Digital tomorrow.',
  description:
    'D2W designs and builds custom software: billing and POS, hotel management, CRM, bookings, stock, websites and online wedding invitations.',
  logo: '/logo-2.png',
  locale: 'en-US',
  // Public URL of the site, used for the sitemap and link previews.
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '') || 'http://localhost:3000',
  // The only email address shown on the site.
  contactEmail: 'hey.d2w@gmail.com',

  // Promises shown across the site. Keep them in line with how you actually operate.
  policies: {
    replyTime: '1–2 business days',
    projectTimeline: '2–6 weeks',
  },
} as const;
