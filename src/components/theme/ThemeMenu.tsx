'use client';

import { useEffect, useRef, useState } from 'react';
import { useThemeChoice } from '@/lib/theme';
import { THEME_OPTIONS, ThemeOptions } from './ThemeOptions';

/** Round button in the header that opens the theme options. */
export function ThemeMenu() {
  const choice = useThemeChoice();
  const { label, icon: Icon } = THEME_OPTIONS.find((option) => option.value === choice)!;
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(false);
    button.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close();
    window.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={menu} className="theme-menu">
      <button ref={button} type="button" aria-expanded={open} aria-label={`Theme: ${label}`} title="Theme"
        onClick={() => setOpen((shown) => !shown)}>
        <Icon size={20} aria-hidden="true" />
      </button>
      {open && <ThemeOptions onChoose={close} />}
    </div>
  );
}
