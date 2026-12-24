'use client';

import { useSyncExternalStore } from 'react';
import { createSignal } from './signal';

// Cookie choice, saved in this browser. Anything optional (analytics, embeds, chat widgets)
// must check `useConsent() === 'all'` before it loads.

type Consent = 'all' | 'essential';
/** `loading` while rendering on the server, `unset` until the visitor chooses. */
type ConsentState = Consent | 'unset' | 'loading';

const KEY = 'd2w-cookie-consent';
const MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000; // ask again after about 6 months

const { notify, subscribe } = createSignal();
let reopened = false;
let memory: Consent | null = null; // used when the browser blocks storage

function read(): ConsentState {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { choice?: string; at?: number } | null;
    const fresh = typeof saved?.at === 'number' && Date.now() - saved.at < MAX_AGE_MS;
    if (fresh && (saved?.choice === 'all' || saved?.choice === 'essential')) return saved.choice;
  } catch {
    // Storage is blocked or the value is damaged: fall through.
  }
  return memory ?? 'unset';
}

export function saveConsent(choice: Consent) {
  memory = choice;
  reopened = false;
  try {
    localStorage.setItem(KEY, JSON.stringify({ choice, at: Date.now() }));
  } catch {
    // Keep the choice for this visit only.
  }
  notify();
}

export function openConsentSettings() {
  reopened = true;
  notify();
}

export function useConsent(): ConsentState {
  return useSyncExternalStore(subscribe, read, () => 'loading');
}

export function useConsentReopened(): boolean {
  return useSyncExternalStore(subscribe, () => reopened, () => false);
}
