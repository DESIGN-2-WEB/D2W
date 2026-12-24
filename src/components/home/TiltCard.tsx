'use client';

import type { PointerEvent, ReactNode } from 'react';

/** A card that leans towards the mouse. Touch screens get a plain card. */
export function TiltCard({ children, className = '', id }: { children: ReactNode; className?: string; id?: string }) {
  function lean(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.setProperty('--tilt-x', `${(-y * 9).toFixed(2)}deg`);
    event.currentTarget.style.setProperty('--tilt-y', `${(x * 11).toFixed(2)}deg`);
  }
  function rest(event: PointerEvent<HTMLElement>) {
    event.currentTarget.style.removeProperty('--tilt-x');
    event.currentTarget.style.removeProperty('--tilt-y');
  }
  return (
    <article id={id} className={`tilt-card ${className}`} onPointerMove={lean} onPointerLeave={rest}>
      {children}
    </article>
  );
}
