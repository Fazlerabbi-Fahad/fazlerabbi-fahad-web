import { useRef, useState } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { revealFade } from '../lib/reveal';
import { useMotionMode } from '../motion';
import { SectionHead } from '../components/SectionHead';
import { sections, skills } from '../content';

/** Seconds for one loop of each row: slow, and different per row. */
const SPEEDS = [70, 88, 64, 96, 78];

function Items({ items }: { items: string[] }) {
  return (
    <>
      {items.map((item) => (
        <li key={item} className="flex items-center gap-[clamp(1.5rem,3vw,3rem)] whitespace-nowrap">
          <span>{item}</span>
          <span aria-hidden="true" className="block size-[0.32rem] rounded-full bg-accent/70" />
        </li>
      ))}
    </>
  );
}

export function Skills() {
  const policy = useMotionMode();
  const root = useRef<HTMLElement>(null);
  const tweens = useRef<gsap.core.Tween[]>([]);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const drift = policy.drift && policy.animate;

  useGSAP(
    () => {
      revealFade(gsap.utils.toArray('[data-skill-row]'), policy, { trigger: root.current!, start: 'top 70%', stagger: 0.14, y: 18 });
      tweens.current = [];
      if (!drift) return;
      gsap.utils.toArray<HTMLElement>('[data-drift-track]').forEach((track, i) => {
        const reverse = i % 2 === 1;
        const tween = gsap.fromTo(
          track,
          { xPercent: reverse ? -50 : 0 },
          { xPercent: reverse ? 0 : -50, duration: SPEEDS[i % SPEEDS.length], ease: 'none', repeat: -1 },
        );
        if (pausedRef.current) tween.timeScale(0);
        tweens.current[i] = tween;
      });
    },
    { scope: root, dependencies: [drift, policy.animate, policy.travel], revertOnUpdate: true },
  );

  const ease = (i: number, to: number) => {
    const t = tweens.current[i];
    if (!t || pausedRef.current) return;
    gsap.to(t, { timeScale: to, duration: to ? 1.2 : 0.8, ease: 'power2.out', overwrite: true });
  };

  const togglePause = () => {
    const next = !pausedRef.current;
    pausedRef.current = next;
    setPaused(next);
    tweens.current.forEach((t) => t && gsap.to(t, { timeScale: next ? 0 : 1, duration: 1, overwrite: true }));
  };

  return (
    <section ref={root} id="skills" aria-labelledby="skills-title" className="relative py-[14svh]">
      <div className="gutter flex flex-wrap items-end justify-between gap-6">
        <SectionHead index="04" label={sections.skills.label} heading={sections.skills.heading} id="skills-title" />
        {drift && (
          <button type="button" onClick={togglePause} aria-pressed={paused} className="mono link shrink-0">
            {paused ? 'Resume drift' : 'Pause drift'}
          </button>
        )}
      </div>

      <div className="mt-16 space-y-4 md:mt-24 md:space-y-6">
        {skills.map((group, i) => {
          // Repeat short groups so each half of the loop is wider than the screen.
          const reps = Math.max(1, Math.ceil(9 / group.items.length));
          return (
            <div
              key={group.name}
              data-skill-row
              className="grid grid-cols-1 items-center gap-y-2 md:grid-cols-[minmax(10rem,20%)_1fr]"
              onPointerEnter={() => ease(i, 0)}
              onPointerLeave={() => ease(i, 1)}
            >
              <h3 className="mono gutter text-muted md:pr-0">{group.name}</h3>
              {drift ? (
                <div
                  className="overflow-hidden"
                  style={{ maskImage: 'linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)' }}
                >
                  <div data-drift-track className="flex w-max font-display text-[clamp(2rem,4.4vw,4rem)] font-extralight leading-[1.25]">
                    {[0, 1].map((half) => (
                      <div key={half} className="flex shrink-0" aria-hidden={half === 1 ? true : undefined}>
                        {Array.from({ length: reps }, (_, r) => (
                          <ul
                            key={r}
                            aria-hidden={half === 0 && r === 0 ? undefined : true}
                            aria-label={half === 0 && r === 0 ? group.name : undefined}
                            className="flex shrink-0 gap-[clamp(1.5rem,3vw,3rem)] pr-[clamp(1.5rem,3vw,3rem)]"
                          >
                            <Items items={group.items} />
                          </ul>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <ul aria-label={group.name} className="gutter flex flex-wrap gap-x-8 gap-y-1 font-display text-[clamp(1.75rem,3.6vw,3.25rem)] font-extralight leading-[1.3] md:pl-0">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
