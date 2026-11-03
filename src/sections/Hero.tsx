import { useRef } from 'react';
import { gsap, SplitText, useGSAP } from '../lib/gsap';
import { appReady } from '../lib/app';
import { protect } from '../lib/reveal';
import { useMotionMode } from '../motion';
import { person, sections } from '../content';

function Letters({ text }: { text: string }) {
  return (
    <>
      {text.split('').map((ch, i) => (
        <span key={i} data-letter className="inline-block will-change-transform">
          {ch === ' ' ? ' ' : ch}
        </span>
      ))}
    </>
  );
}

export function Hero() {
  const policy = useMotionMode();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const letters = el.querySelectorAll<HTMLElement>('[data-letter]');
      const name = el.querySelector<HTMLElement>('[data-name]')!;
      const meta = el.querySelectorAll<HTMLElement>('[data-meta]');
      const intro = el.querySelector<HTMLElement>('[data-intro]')!;
      const cue = el.querySelector<HTMLElement>('[data-cue]')!;
      const cueDot = el.querySelector<HTMLElement>('[data-cue-dot]')!;
      if (!policy.animate) return;

      const done = protect(name);
      const split = SplitText.create(intro, { type: 'words', tag: 'span', aria: 'none' });

      gsap.set(letters, policy.travel ? { yPercent: 115, filter: 'blur(8px)' } : { opacity: 0, filter: 'blur(8px)' });
      gsap.set(split.words, { opacity: 0, filter: 'blur(8px)', y: policy.travel ? 12 : 0 });
      gsap.set([...meta, cue], { opacity: 0, filter: 'blur(6px)' });

      // Built once, paused, and played when the preloader hands over (no re-split at that moment).
      const tl = gsap.timeline({ paused: true, delay: 0.1, onStart: done });
      tl.to(letters, {
        yPercent: 0, opacity: 1, filter: 'blur(0px)',
        duration: 1.6, ease: 'expo.out', stagger: { each: 0.045, from: 'start' },
      })
        .to(meta, { opacity: 1, filter: 'blur(0px)', duration: 1.4, stagger: 0.15 }, 0.6)
        .to(split.words, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 1.4, ease: 'power3.out', stagger: 0.045 }, 0.75)
        .to(cue, { opacity: 1, filter: 'blur(0px)', duration: 1.4 }, 1.3)
        .add(() => gsap.set(letters, { clearProps: 'filter' }));
      const play = () => appReady.get() && tl.play();
      play();
      const unsub = appReady.subscribe(play);

      // The scroll cue's dot drifts slowly down its line (or breathes, when travel is reduced).
      if (policy.travel) {
        gsap.fromTo(cueDot, { yPercent: -120 }, { yPercent: 520, duration: 3.2, ease: 'sine.inOut', repeat: -1 });
      } else {
        gsap.fromTo(cueDot, { opacity: 0.25 }, { opacity: 1, duration: 2.4, ease: 'sine.inOut', repeat: -1, yoyo: true });
      }

      // Each letter floats on a slow sine: ±3px over 6s, eased in after the intro.
      if (policy.letterFloat) {
        const amp = { v: 0 };
        tl.to(amp, { v: 1, duration: 3, ease: 'sine.inOut' }, 2.1);
        const setters = Array.from(letters, (l) => gsap.quickSetter(l, 'y', 'px'));
        const float = (time: number) => {
          if (!amp.v) return;
          for (let i = 0; i < setters.length; i++) {
            setters[i](Math.sin((time * Math.PI * 2) / 6 + i * 0.55) * 3 * amp.v);
          }
        };
        gsap.ticker.add(float);
        // gsap.context reverts tweens, not ticker callbacks.
        return () => {
          unsub();
          gsap.ticker.remove(float);
        };
      }
      return unsub;
    },
    { scope: root, dependencies: [policy.animate, policy.travel, policy.letterFloat], revertOnUpdate: true },
  );

  // Gentle parallax: the name drifts up and softens as the hero leaves.
  useGSAP(
    () => {
      if (!policy.parallax) return;
      const name = root.current!.querySelector('[data-name]');
      gsap.to(name, {
        y: () => -window.innerHeight * 0.12,
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
      });
    },
    { scope: root, dependencies: [policy.parallax], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="top" aria-label="Introduction" className="gutter relative flex min-h-[100svh] flex-col justify-end pb-[9svh] pt-32">
      <h1 data-name className="display-hero">
        <span className="sr-only">{person.name}</span>
        <span aria-hidden="true" className="block">
          {person.nameLines.map((line, i) => (
            <span
              key={line}
              className={`block pb-[0.14em] -mb-[0.14em] ${i === 1 ? 'pl-[12vw] italic md:pl-[26vw]' : ''}`}
              style={{ overflowX: 'visible', overflowY: 'clip' }}
            >
              <Letters text={line} />
            </span>
          ))}
        </span>
      </h1>

      <div className="mt-12 grid grid-cols-12 items-end gap-x-6 gap-y-8 md:mt-16">
        <p data-meta className="mono col-span-12 text-muted md:col-span-4">
          {person.title} · {person.city}
        </p>
        <p data-intro className="col-span-12 font-display text-[clamp(1.375rem,2.4vw,2.25rem)] font-light italic leading-snug md:col-span-6">
          {person.intro}
        </p>
        <div data-cue className="col-span-12 flex items-center gap-4 md:col-span-2 md:flex-col md:items-end md:gap-3">
          <span className="mono text-muted">{sections.hero.scrollCue}</span>
          <span aria-hidden="true" className="relative block h-12 w-px overflow-hidden bg-line/30">
            <span data-cue-dot className="absolute left-0 top-0 block h-2 w-px bg-accent" />
          </span>
        </div>
      </div>
    </section>
  );
}
