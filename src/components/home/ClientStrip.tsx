'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Client } from '@/lib/types';

/** Enough logos in one run to be wider than a large screen, so the strip never shows a gap. */
const LOGOS_PER_RUN = 14;
const SECONDS_PER_LOGO = 5;

export type StripClient = Pick<Client, 'id' | 'name' | 'quote' | 'person' | 'role'> & { logo: string };

/** Logos sliding from right to left. Pointing at one, or tapping it, stops the strip and shows that client's review. */
export function ClientStrip({ clients }: { clients: StripClient[] }) {
  const wrapper = useRef<HTMLDivElement>(null);
  /** The review on screen, and where its logo is. */
  const [review, setReview] = useState<{ client: StripClient; x: number } | null>(null);
  const isOpen = review !== null;

  const repeats = Math.ceil(LOGOS_PER_RUN / clients.length);
  // The strip is two identical runs. It slides by exactly one run, then starts over unnoticed.
  const strip = Array.from({ length: repeats * 2 }, () => clients).flat();

  function show(client: StripClient, logo: HTMLElement) {
    const { left, width } = logo.getBoundingClientRect();
    setReview({ client, x: left + width / 2 - wrapper.current!.getBoundingClientRect().left });
  }

  useEffect(() => {
    if (!isOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (!(event.target as Element).closest('.logo-strip button, .review')) setReview(null);
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setReview(null);
    window.addEventListener('pointerdown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  return (
    <div
      ref={wrapper}
      className="client-strip"
      onPointerLeave={(event) => event.pointerType === 'mouse' && setReview(null)}
      onBlur={(event) => event.relatedTarget && !event.currentTarget.contains(event.relatedTarget) && setReview(null)}
    >
      <div className={`logo-strip${isOpen ? ' is-paused' : ''}`}>
        <ul style={{ animationDuration: `${clients.length * repeats * SECONDS_PER_LOGO}s` }}>
          {strip.map((client, i) => {
            const { id, name, quote, logo } = client;
            const picture = logo ? <Image src={logo} alt={name} fill unoptimized /> : <strong>{name}</strong>;
            // Only the first of each logo is read out; the rest are there for the movement.
            const isCopy = i >= clients.length;
            return (
              <li key={`${id}-${i}`} aria-hidden={isCopy || undefined}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'mouse') return;
                  if (quote) show(client, event.currentTarget);
                  else setReview(null);
                }}>
                {quote ? (
                  <button type="button" tabIndex={isCopy ? -1 : undefined} aria-label={`${name}, read their review`}
                    onFocus={(event) => show(client, event.currentTarget)} onClick={(event) => show(client, event.currentTarget)}>
                    {picture}
                  </button>
                ) : picture}
              </li>
            );
          })}
        </ul>
      </div>

      <div aria-live="polite">
        {review && (
          <figure className="review" style={{ '--x': `${review.x}px` } as React.CSSProperties}>
            <blockquote>“{review.client.quote}”</blockquote>
            <figcaption>
              <strong>{review.client.person || review.client.name}</strong>
              <span>{[review.client.role, review.client.person && review.client.name].filter(Boolean).join(', ')}</span>
            </figcaption>
          </figure>
        )}
      </div>
    </div>
  );
}
