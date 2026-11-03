import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { revealFade } from '../lib/reveal';
import { useMotionMode } from '../motion';
import { SectionHead } from '../components/SectionHead';
import { education, experience, sections } from '../content';

type Entry = { key: string; when: string; heading: string; sub: string; bullets: string[] };

const entries: Entry[] = [
  ...experience.map((r) => ({
    key: r.company,
    when: `${r.start} – ${r.end}`,
    heading: r.company,
    sub: r.title,
    bullets: r.bullets,
  })),
  {
    key: 'education',
    when: `${education.start} – ${education.end}`,
    heading: education.school,
    sub: education.degree,
    bullets: [],
  },
];

export function Experience() {
  const policy = useMotionMode();
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const line = useRef<SVGLineElement>(null);

  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>('[data-entry]');
      if (!policy.animate) {
        gsap.set(line.current, { strokeDashoffset: 0 });
        return;
      }
      // The line draws itself as you scroll.
      gsap.fromTo(
        line.current,
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: list.current, start: 'top 72%', end: 'bottom 62%', scrub: 1 } },
      );
      items.forEach((item) => {
        const dot = item.querySelector('[data-dot]');
        ScrollTrigger.create({ trigger: item, start: 'top 62%', end: 'bottom 62%', toggleClass: { targets: dot, className: 'is-active' } });
        revealFade(item.querySelectorAll('[data-drift]'), policy, { trigger: item, start: 'top 80%', stagger: 0.12, y: 22 });
      });
    },
    { scope: root, dependencies: [policy.animate, policy.travel], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="experience" aria-labelledby="experience-title" className="gutter relative py-[14svh]">
      <SectionHead index="02" label={sections.experience.label} heading={sections.experience.heading} id="experience-title" />
      <ol ref={list} className="relative mt-20 md:ml-[25%] md:mt-28">
        <svg aria-hidden="true" className="absolute left-0 top-2 h-[calc(100%-0.5rem)] w-px overflow-visible">
          <line x1="0.5" y1="0" x2="0.5" y2="100%" stroke="var(--c-line)" strokeOpacity="0.2" />
          <line ref={line} x1="0.5" y1="0" x2="0.5" y2="100%" stroke="var(--c-accent)" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
        </svg>
        {entries.map((e) => (
          <li key={e.key} data-entry className="relative pb-24 pl-9 last:pb-0 md:pl-16">
            <span
              data-dot
              aria-hidden="true"
              className="exp-dot absolute -left-[5px] top-[0.55rem] block size-[11px] rounded-full border border-line bg-ground"
            />
            <p data-drift className="mono text-muted">
              {e.when}
            </p>
            <h3 data-drift className="mt-3 font-display text-[clamp(1.75rem,3.2vw,2.75rem)] font-light leading-tight">
              {e.heading}
            </h3>
            <p data-drift className="mt-1 text-muted">
              {e.sub}
            </p>
            {e.bullets.length > 0 && (
              <ul className="mt-7 max-w-[60ch] space-y-3">
                {e.bullets.map((b) => (
                  <li key={b} data-drift className="grid grid-cols-[1.5rem_1fr]">
                    <span aria-hidden="true" className="mt-[0.85em] block h-px w-3 bg-accent" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
