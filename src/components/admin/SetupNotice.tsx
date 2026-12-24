import { TriangleAlert } from 'lucide-react';
import Link from 'next/link';

/** Shown in the admin area until Supabase environment variables are configured. */
export function SetupNotice() {
  return (
    <div className="admin-center">
      <div className="login-card">
        <header>
          <TriangleAlert size={36} color="var(--warning)" />
          <h1>Connect your database</h1>
          <p className="muted">
            The admin area needs Supabase. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
            <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to <code>.env.local</code>, run{' '}
            <code>supabase/schema.sql</code>, then restart the dev server. See README.md for step-by-step setup.
          </p>
        </header>
        <Link href="/" className="btn btn-outline btn-block">Back to site</Link>
      </div>
    </div>
  );
}
