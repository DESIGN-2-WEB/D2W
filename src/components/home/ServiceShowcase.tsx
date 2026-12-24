'use client';

import { Check, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Scene3D } from '@/components/three/Scene3D';
import { SERVICES } from '@/lib/services';

/**
 * Shows each service in turn, with its 3D model. Picking one jumps to it, and the turns carry on from there.
 * The time each gets is the length of the `showcase-timer` animation in home.css.
 */
export function ServiceShowcase() {
  const [activeId, setActiveId] = useState<string>(SERVICES[0].id);
  const [paused, setPaused] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const active = SERVICES.find((service) => service.id === activeId)!;

  // Every open service gets the height of the tallest one, so the page below never moves when they change.
  useEffect(() => {
    const element = list.current;
    if (!element) return;
    const texts = [...element.querySelectorAll<HTMLElement>('.showcase-panel > div')];
    const sizes = new ResizeObserver(() => {
      const tallest = Math.max(...texts.map((text) => text.offsetHeight));
      element.style.setProperty('--panel-height', `${tallest}px`);
    });
    texts.forEach((text) => sizes.observe(text));
    return () => sizes.disconnect();
  }, []);

  function showNext() {
    const next = SERVICES.findIndex((service) => service.id === activeId) + 1;
    setActiveId(SERVICES[next % SERVICES.length].id);
  }

  function choose(id: string) {
    setActiveId(id);
    // On phones the model can be off screen; this only scrolls if it is.
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    stage.current?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }

  return (
    <div className={paused ? 'showcase is-paused' : 'showcase'}>
      <div ref={stage} className="showcase-stage">
        <Scene3D scene="services" active={activeId} label={`3D model: ${active.model}`} />
        <button
          type="button"
          className="showcase-pause"
          aria-label={paused ? 'Show the services in turn' : 'Stay on this service'}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
        </button>
      </div>
      <ul ref={list} className="showcase-list">
        {SERVICES.map(({ id, icon: Icon, title, text, includes }) => {
          const open = id === activeId;
          return (
            <li key={id} className={open ? 'open' : undefined}>
              <button type="button" aria-expanded={open} aria-controls={`panel-${id}`} onClick={() => choose(id)}>
                <Icon size={22} aria-hidden="true" /> {title}
              </button>
              <div id={`panel-${id}`} className="showcase-panel" inert={!open}>
                <div>
                  <p>{text}</p>
                  <ul className="perks">
                    {includes.map((item) => <li key={item}><Check size={16} aria-hidden="true" /> {item}</li>)}
                  </ul>
                </div>
              </div>
              {open && <span className="showcase-timer" onAnimationEnd={showNext} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
