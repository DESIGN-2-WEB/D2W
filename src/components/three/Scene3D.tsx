'use client';

import { useEffect, useRef, useState } from 'react';
import { useTheme } from '@/lib/theme';
import type { SceneName, Stage } from '@/three/stage';

type Props = {
  scene: SceneName;
  /** What the scene shows, for people who can't see it. */
  label: string;
  /** Which model to show, for scenes with several. */
  active?: string;
  className?: string;
};

/** Loads the 3D code only when the scene is about to be seen. Without WebGL the page works the same, minus the model. */
export function Scene3D({ scene, label, active, className = '' }: Props) {
  const theme = useTheme();
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const wanted = useRef(active);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let cancelled = false;

    const nearby = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        nearby.disconnect();
        try {
          const { createStage } = await import('@/three/stage');
          if (cancelled) return;
          const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          stage.current = createStage(element, scene, theme, still);
          if (wanted.current) stage.current.setActive(wanted.current);
          setState('ready');
        } catch (error) {
          console.warn('[3d] Scene not shown:', error);
          if (!cancelled) setState('failed');
        }
      },
      { rootMargin: '300px' },
    );
    nearby.observe(element);

    return () => {
      cancelled = true;
      nearby.disconnect();
      stage.current?.dispose();
      stage.current = null;
    };
  }, [scene, theme]);

  useEffect(() => {
    wanted.current = active;
    if (active) stage.current?.setActive(active);
  }, [active]);

  return <div ref={host} className={`scene ${className}`} data-state={state} role="img" aria-label={label} />;
}
