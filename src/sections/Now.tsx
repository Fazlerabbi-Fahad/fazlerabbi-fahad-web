import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { revealFade } from '../lib/reveal';
import { useMotionMode } from '../motion';
import { SectionHead } from '../components/SectionHead';
import { now, sections } from '../content';

export function Now() {
  const policy = useMotionMode();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>('[data-now]').forEach((item) => revealFade(item, policy, { trigger: item, y: 24, duration: 1.6 }));
    },
    { scope: root, dependencies: [policy.animate, policy.travel], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="now" aria-labelledby="now-title" className="gutter relative py-[14svh]">
      <SectionHead index="05" label={sections.now.label} heading={sections.now.heading} id="now-title" />
      <ul className="mt-16 space-y-14 md:ml-[25%] md:mt-24">
        {now.map((item) => (
          <li key={item.title} data-now className="grid gap-x-10 gap-y-3 md:grid-cols-[1fr_auto]">
            <div>
              <h3 className="font-display text-[clamp(1.625rem,2.8vw,2.375rem)] font-light leading-tight">{item.title}</h3>
              <p className="mt-2 max-w-[52ch] text-muted">{item.note}</p>
            </div>
            <p className="mono text-accent-ink md:pt-3">{item.status}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
