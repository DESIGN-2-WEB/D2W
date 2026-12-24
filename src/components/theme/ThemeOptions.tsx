'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { chooseTheme, useThemeChoice } from '@/lib/theme';

export const THEME_OPTIONS = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
] as const;

export function ThemeOptions({ onChoose }: { onChoose?: () => void }) {
  const choice = useThemeChoice();
  return (
    <div className="theme-options" role="group" aria-label="Theme">
      {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
        <button key={value} type="button" aria-label={label} aria-pressed={choice === value}
          onClick={() => {
            chooseTheme(value);
            onChoose?.();
          }}>
          <Icon size={18} aria-hidden="true" /> <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
