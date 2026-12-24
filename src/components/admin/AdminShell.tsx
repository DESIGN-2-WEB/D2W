'use client';

import { Award, FileText, Globe, Loader2, LogOut, MessageSquare, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ThemeOptions } from '@/components/theme/ThemeOptions';
import { siteConfig } from '@/lib/config';
import { getBrowserSupabase } from '@/lib/supabase/browser';
import { isAdmin } from '@/lib/supabase/is-admin';
import { AdminContext } from './AdminContext';
import { SetupNotice } from './SetupNotice';

const NAV = [
  { href: '/admin', label: 'Messages', icon: MessageSquare },
  { href: '/admin/clients', label: 'Clients', icon: Users },
  { href: '/admin/catalog', label: 'Catalog', icon: FileText },
  { href: '/admin/registrations', label: 'Registrations', icon: Award },
];

/**
 * Guards every dashboard page: only signed-in users listed in the `admins` table get through.
 * Real protection is enforced by Row Level Security in the database — this just keeps the UI honest.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const supabase = getBrowserSupabase();
  const router = useRouter();
  const pathname = usePathname();
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    async function verify() {
      const { data: { session } } = await supabase!.auth.getSession();
      if (!session) {
        router.replace('/admin/login');
        return;
      }
      const allowed = await isAdmin(supabase!);
      if (!active) return;
      if (!allowed) {
        await supabase!.auth.signOut();
        router.replace('/admin/login?error=forbidden');
        return;
      }
      setEmail(session.user.email ?? 'Admin');
    }

    verify();
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') router.replace('/admin/login');
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [supabase, router]);

  if (!supabase) return <SetupNotice />;

  if (!email) {
    return (
      <div className="admin-center" aria-busy="true">
        <Loader2 size={28} className="spin muted" />
      </div>
    );
  }

  return (
    <AdminContext.Provider value={{ supabase, email }}>
      <div className="admin-shell">
        <aside className="admin-sidebar">
          <Link href="/admin" className="admin-brand">
            <Image src={siteConfig.logo} alt="" width={32} height={32} />
            {siteConfig.name} <small>Admin</small>
          </Link>
          <nav className="admin-nav" aria-label="Admin">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link key={href} href={href} aria-current={active ? 'page' : undefined}>
                  <Icon size={18} /> {label}
                </Link>
              );
            })}
          </nav>
          <div className="admin-sidebar-footer">
            <div className="admin-user" title={email}>{email}</div>
            <Link href="/" target="_blank"><Globe size={18} /> View site</Link>
            <button type="button" onClick={() => supabase.auth.signOut()}>
              <LogOut size={18} /> Sign out
            </button>
          </div>
          <ThemeOptions />
        </aside>
        <main className="admin-main">{children}</main>
      </div>
    </AdminContext.Provider>
  );
}
