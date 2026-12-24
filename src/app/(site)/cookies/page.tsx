import type { Metadata } from 'next';
import { CookieSettingsButton } from '@/components/consent/CookieSettingsButton';

export const metadata: Metadata = {
  title: 'Cookies',
  description: 'What this site stores in your browser, and how to change your choice.',
};

export default function CookiesPage() {
  return (
    <div className="page container">
      <article className="prose">
        <h1 className="heading-1">Cookies</h1>
        <p className="updated">Last updated: December 2026</p>
        <p>
          Cookies and browser storage are small notes a website keeps on your device. This site keeps very few, and
          none of them track you across other websites.
        </p>
        <h2>What we store now</h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th scope="col">Name</th><th scope="col">What it’s for</th><th scope="col">How long</th></tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">d2w-cookie-consent</th>
                <td>Remembers the cookie choice you made, so we don’t keep asking.</td>
                <td>About 6 months, then we ask again</td>
              </tr>
              <tr>
                <th scope="row">d2w-theme</th>
                <td>Remembers whether you picked the light or dark theme.</td>
                <td>Until you pick System again</td>
              </tr>
              <tr>
                <th scope="row">Sign-in session (sb-…)</th>
                <td>Keeps our own staff signed in to the admin area. Visitors never get this one.</td>
                <td>Until they sign out</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h2>Visitor statistics</h2>
        <p>
          We don’t collect any at the moment. If we start, we’ll list the details here first, and they’ll run only if you
          allow them.
        </p>
        <h2>Change your choice</h2>
        <p>You can change your mind at any time.</p>
        <div className="inline-settings"><CookieSettingsButton /></div>
      </article>
    </div>
  );
}
