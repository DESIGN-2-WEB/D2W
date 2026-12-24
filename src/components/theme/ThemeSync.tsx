'use client';

import { useLayoutEffect } from 'react';
import { applyTheme, useTheme } from '@/lib/theme';

/** Keeps the page in step with the visitor's choice, their device and other open tabs. */
export function ThemeSync() {
  const theme = useTheme();
  useLayoutEffect(applyTheme, [theme]);
  return null;
}
