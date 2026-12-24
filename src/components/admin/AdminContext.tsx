'use client';

import type { SupabaseClient } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

type AdminContextValue = {
  supabase: SupabaseClient;
  email: string;
};

export const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin(): AdminContextValue {
  const value = useContext(AdminContext);
  if (!value) throw new Error('useAdmin must be used inside the admin dashboard layout');
  return value;
}

type QueryState<T> = { data?: T; error?: string; loading: boolean };

/**
 * Loads data for an admin page with the signed-in admin's client.
 * `loader` must be a stable (module-level) function; `arg` is passed through to it.
 */
export function useAdminQuery<T, A = undefined>(loader: (supabase: SupabaseClient, arg: A) => Promise<T>, arg?: A) {
  const { supabase } = useAdmin();
  const [state, setState] = useState<QueryState<T>>({ loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    loader(supabase, arg as A).then(
      (data) => active && setState({ data, loading: false }),
      (err: { message?: string }) => active && setState({ error: err?.message ?? 'Something went wrong', loading: false }),
    );
    return () => {
      active = false;
    };
  }, [supabase, loader, arg, version]);

  const reload = useCallback(() => {
    setState((s) => ({ ...s, loading: true }));
    setVersion((v) => v + 1);
  }, []);

  return { ...state, reload };
}

/** Runs a change such as save or delete, tracks what is busy, then reloads the list. */
export function useAction(reload: () => void) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(id: string, action: () => Promise<void>) {
    setBusyId(id);
    setError(null);
    try {
      await action();
      reload();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  return { busyId, error, run };
}
