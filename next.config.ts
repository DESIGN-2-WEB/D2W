import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV === 'development';
const database = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';

/** What a page may load, and from where. Add a service here before using it, such as an analytics script. */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' blob: data: ${database}`,
  "font-src 'self'",
  `connect-src 'self' ${database}${isDev ? ' ws:' : ''}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const SECURITY_HEADERS = {
  'Content-Security-Policy': contentSecurityPolicy,
  // Other sites can't show this one inside a frame, to trick people into clicking.
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  // Always use the secure address. Browsers ignore this on http, so it doesn't affect development.
  'Strict-Transport-Security': 'max-age=63072000',
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Server action arguments include the admin's sign-in token: keep them out of the terminal.
  logging: { serverFunctions: false },
  async headers() {
    return [{ source: '/(.*)', headers: Object.entries(SECURITY_HEADERS).map(([key, value]) => ({ key, value })) }];
  },
};

export default nextConfig;
