'use client';

import { useSyncExternalStore } from 'react';
import { createSignal } from './signal';
import { THEME_KEY } from './theme-script';

// The visitor's theme choice, saved in this browser. "system" follows the device and isn't saved.

export type Theme = 'light' | 'dark';
type ThemeChoice = 'system' | Theme;

const PAGE_COLORS: Record<Theme, string> = { light: '#ffffff', dark: '#000000' };

const signal = createSignal();
let memory: ThemeChoice = 'system'; // used when the browser blocks storage

const deviceTheme = () => window.matchMedia('(prefers-color-scheme: light)');

function readChoice(): ThemeChoice {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'light' || saved === 'dark' ? saved : 'system';
  } catch {
    return memory;
  }
}

function readTheme(): Theme {
  const choice = readChoice();
  if (choice !== 'system') return choice;
  return deviceTheme().matches ? 'light' : 'dark';
}

export function applyTheme() {
  const theme = readTheme();
  document.documentElement.dataset.theme = theme;
  // Colour of the browser's own bar on phones.
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    meta.content = PAGE_COLORS[theme];
  });
}

function subscribe(listener: () => void) {
  const device = deviceTheme();
  const unsubscribe = signal.subscribe(listener);
  device.addEventListener('change', listener);
  return () => {
    unsubscribe();
    device.removeEventListener('change', listener);
  };
}

export function chooseTheme(choice: ThemeChoice) {
  memory = choice;
  try {
    if (choice === 'system') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch {
    // Keep the choice for this visit only.
  }
  signal.notify();
}

export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(subscribe, readChoice, () => 'system');
}

/** The theme on screen right now. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, readTheme, () => 'dark');
}
