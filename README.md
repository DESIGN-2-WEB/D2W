# D2W: Design 2 Web

Website for D2W, a custom software studio, with an inbox for customer messages.
Built with Next.js 16 (App Router), React 19, Three.js (3D) and Supabase (database and sign-in).

## What's in it

- **Public site:** home page, what we build, catalog, about, registrations, FAQ, contact, privacy, cookies, terms
- **3D scenes:** a laptop and phone, one model per service, and the logo. They load when needed, pause off screen, and stay still for visitors who prefer less motion
- **Contact form:** messages are saved to the database and shown in the admin inbox
- **Admin (`/admin`):** sign in, then read, reply to and delete messages
- **Clients (`/admin/clients`):** the sliding client logos on the home page. Pointing at a logo, or tapping it, shows that client's review. The section is hidden on the live site until it has an entry
- **Registrations (`/admin/registrations`):** add, edit, hide or delete the certificates on the public Registrations page, with a picture
- **Catalog (`/admin/catalog`):** upload, replace or remove the PDF on the public Catalog page
- **Themes:** system, light or dark, from the button in the header. System is the default
- **Cookie consent:** visitors choose "Essential only" or "Allow statistics" and can change it from the footer
- **Security:** the database decides who may do what (Row Level Security), limits how many messages arrive per hour, and accepts only the right kinds of file. `next.config.ts` sends security headers with every page

## Project structure

```
next.config.ts              Security headers, and what pages may load
supabase/schema.sql         The whole database: tables, files and security rules
supabase/remove-store.sql   Optional: deletes the old shop's tables
src/
  app/
    layout.tsx  globals.css   Fonts, metadata, design tokens, buttons, forms
    sitemap.ts  robots.ts     Search engine files
    opengraph-image.jpg       Picture shown when a link to the site is shared
    not-found.tsx             404 page
    global-error.tsx          Last-resort error page (public pages use (site)/error.tsx)
    (site)/                   Public pages
    admin/                    Sign-in, messages, clients, catalog, registrations
  actions/                    Saves a contact message, refreshes pages after an admin change
  components/
    home/                     Service picker, client logos, layered screen, tilting cards
    three/Scene3D.tsx         Loads a 3D scene into the page
    theme/                    Theme button and the script that sets the theme before the page shows
    consent/                  Cookie notice and settings button
    layout/  contact/  forms/  admin/
  three/                      The 3D models and the code that draws them
  lib/
    config.ts                 Name, tagline, reply time, project time
    services.ts               The list of things D2W builds
    consent.ts  theme.ts      Cookie choice and theme choice (localStorage)
    content.ts  catalog.ts    What the public pages read from the database
    admin-api.ts              What the admin pages read and save
  styles/                     layout.css, home.css, pages.css (public site), admin.css
```

## Setup

### 1. Install and run

```bash
npm install
npm run dev
```

### 2. Create the database

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste `supabase/schema.sql` and click **Run**. It says "Database is ready".
3. Copy `.env.example` to `.env.local` and fill in the Project URL and publishable key.
4. Restart `npm run dev`.

### 3. Create your admin account

1. In Supabase, go to **Authentication → Users → Add user**. Enter your email and a strong password, and tick "Auto confirm".
2. In the **SQL Editor**, run (with your email):

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```

3. Turn off public sign-ups under **Authentication → Sign In / Providers**.
4. Sign in at `/admin/login`.

### 4. Before going live

- Set `NEXT_PUBLIC_SITE_URL` to the live address. The contact email is `contactEmail` in `src/lib/config.ts`.
- Add your registrations (MSME and so on) under **Registrations** in the admin. Hide or delete the placeholders you won't fill in.
- Check that the reply time and project time in `src/lib/config.ts` are true for you.
- Run `npm audit`. If it finds something, run `npm audit fix`, then `npm run build`.
- Read the terms and privacy pages and have them checked for your country.

## Adding analytics or other optional scripts

Load them only when the visitor has agreed, list them on the cookies page, and allow their address in `next.config.ts`:

```tsx
const allowed = useConsent() === 'all'; // from '@/lib/consent'
```
