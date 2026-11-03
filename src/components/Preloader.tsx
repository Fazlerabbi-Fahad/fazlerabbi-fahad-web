import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { appReady } from '../lib/app';
import { stopScroll } from '../lib/scroll';
import { useMotionMode } from '../motion';
import { person } from '../content';

const KEY = 'stillwater-visited';

function visited() {
  try {
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * First visit per session only: the letters of the short name breathe in from blur, a thin sage line
 * fills as fonts arrive, then the mist parts upward into the hero. Never longer than 1.6s.
 */
export function Preloader() {
  const policy = useMotionMode();
  const [done, setDone] = useState(() => !policy.animate || visited());
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (done) appReady.set(true);
  }, [done]);

  useGSAP(
    () => {
      if (done) return;
      const el = root.current!;
      const letters = el.querySelectorAll('[data-pl-letter]');
      const line = el.querySelector('[data-pl-line]');
      const word = el.querySelector('[data-pl-word]');
      stopScroll(true);
      const t0 = performance.now();

      // Letters are inline spans (opacity + blur only), so the word paints as one block of text.
      gsap.set(letters, { opacity: 0, filter: 'blur(10px)' });
      gsap.set(line, { scaleX: 0, transformOrigin: 'left center' });

      gsap.to(letters, { opacity: 1, filter: 'blur(0px)', duration: 0.7, stagger: 0.07, ease: 'power3.out' });
      // The line tracks loading: most of the way on its own, the rest once fonts are ready.
      gsap.to(line, { scaleX: 0.7, duration: 0.7, ease: 'power2.out' });
      document.fonts?.ready.then(() => gsap.to(line, { scaleX: 1, duration: 0.25, ease: 'power2.out', overwrite: true }));

      const exit = gsap.timeline({
        delay: 0.85,
        onStart: () => {
          gsap.to(line, { scaleX: 1, duration: 0.2, overwrite: true });
        },
        onComplete: () => {
          if (import.meta.env.DEV) console.debug(`[stillwater] preloader ${Math.round(performance.now() - t0)}ms`);
          stopScroll(false);
          try {
            sessionStorage.setItem(KEY, '1');
          } catch {
            /* ignore */
          }
          setDone(true);
        },
      });
      exit.add(() => appReady.set(true), 0.15);
      if (policy.travel) {
        exit
          .to(el, { yPercent: -100, duration: 0.7, ease: 'power3.inOut' }, 0)
          .to(word, { yPercent: -60, opacity: 0, filter: 'blur(8px)', duration: 0.6, ease: 'power2.in' }, 0);
      } else {
        exit.to(el, { opacity: 0, filter: 'blur(8px)', duration: 0.7, ease: 'power2.inOut' }, 0);
      }
      // Hard cap, in case a tab was backgrounded mid-animation.
      const cap = window.setTimeout(() => exit.progress(1), 1650);
      return () => window.clearTimeout(cap);
    },
    { scope: root, dependencies: [] },
  );

  if (done) return null;

  return (
    <div ref={root} aria-hidden="true" className="fixed inset-0 z-[70] grid place-items-center bg-ground">
      {/* The soft lower edge that trails as the mist lifts. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-full h-[35vh]"
        style={{ background: 'linear-gradient(to bottom, var(--c-ground), transparent)', filter: 'blur(12px)', transform: 'translateY(-12px)' }}
      />
      <div data-pl-word className="flex flex-col items-center gap-6">
        <p className="font-display text-[clamp(3rem,10vw,8rem)] font-extralight italic leading-none">
          {person.shortName.split('').map((ch, i) => (
            <span key={i} data-pl-letter>
              {ch}
            </span>
          ))}
        </p>
        <div className="h-px w-40 overflow-hidden bg-line/25">
          <div data-pl-line className="h-full w-full bg-accent" />
        </div>
      </div>
    </div>
  );
}
