'use client';

import { Lock } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Alert } from '@/components/forms/Alert';
import { Field } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import { getBrowserSupabase } from '@/lib/supabase/browser';
import { isAdmin } from '@/lib/supabase/is-admin';
import { SetupNotice } from './SetupNotice';

const NO_ACCESS = 'That account doesn’t have admin access.';

export function LoginForm({ forbidden }: { forbidden: boolean }) {
  const supabase = getBrowserSupabase();
  const router = useRouter();
  const [error, setError] = useState(forbidden ? NO_ACCESS : null);
  const [submitting, setSubmitting] = useState(false);

  // Already signed in as an admin? Skip straight to the dashboard.
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session && (await isAdmin(supabase))) router.replace('/admin');
    });
  }, [supabase, router]);

  if (!supabase) return <SetupNotice />;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitting(true);
    setError(null);

    const { error: signInError } = await supabase!.auth.signInWithPassword({
      email: String(form.get('email') ?? '').trim(),
      password: String(form.get('password') ?? ''),
    });

    if (signInError) {
      setSubmitting(false);
      setError(
        signInError.message.toLowerCase().includes('fetch')
          ? 'Can’t reach the database. Check your Supabase URL and internet connection.'
          : 'Incorrect email or password.',
      );
      return;
    }

    if (!(await isAdmin(supabase!))) {
      await supabase!.auth.signOut();
      setSubmitting(false);
      setError(NO_ACCESS);
      return;
    }
    router.replace('/admin');
  }

  return (
    <div className="admin-center">
      <div className="login-card">
        <header>
          <Lock size={32} />
          <h1>Admin sign-in</h1>
          <p className="muted small">Sign in to manage messages, clients, the catalog and registrations.</p>
        </header>
        <form className="form" onSubmit={handleSubmit}>
          <Field name="email" label="Email" type="email" autoComplete="username" required />
          <Field name="password" label="Password" type="password" autoComplete="current-password" required />
          {error && <Alert>{error}</Alert>}
          <SubmitButton busy={submitting} busyText="Signing in…" className="btn-lg btn-block">Sign in</SubmitButton>
          <Link href="/" className="btn btn-ghost btn-block">Back to site</Link>
        </form>
      </div>
    </div>
  );
}
