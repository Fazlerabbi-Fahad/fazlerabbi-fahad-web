import { useRef } from 'react';
import { gsap, SplitText, useGSAP } from '../lib/gsap';
import { revealFade } from '../lib/reveal';
import { useStore } from '../lib/store';
import { palette, themeStore } from '../lib/theme';
import { useMotionMode } from '../motion';
import { SectionHead } from '../components/SectionHead';
import { person, sections } from '../content';

export function About() {
  const policy = useMotionMode();
  const theme = useStore(themeStore);
  const root = useRef<HTMLElement>(null);
  const para = useRef<HTMLParagraphElement>(null);
  const facts = useRef<HTMLDListElement>(null);

  // Words light up from muted to ink as you read down the paragraph (scrubbed to scroll).
  useGSAP(
    () => {
      if (!policy.animate) return;
      const split = SplitText.create(para.current!, { type: 'words', tag: 'span', aria: 'none' });
      const colors = palette[theme];
      gsap.fromTo(
        split.words,
        { color: colors.muted },
        {
          color: colors.ink,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: para.current, start: 'top 78%', end: 'bottom 52%', scrub: 1 },
        },
      );
    },
    { scope: root, dependencies: [policy.animate, theme], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      revealFade(facts.current!.children, policy, { trigger: facts.current!, stagger: 0.14, y: 18 });
    },
    { scope: root, dependencies: [policy.animate, policy.travel], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="about" aria-labelledby="about-title" className="gutter relative py-[18svh]">
      <SectionHead index="01" label={sections.about.label} id="about-title" />
      <div className="mt-12 grid grid-cols-12 gap-x-6 gap-y-16 md:mt-16">
        <p
          ref={para}
          className="col-span-12 font-display text-[clamp(1.625rem,3.3vw,3.15rem)] font-light leading-[1.24] tracking-[-0.01em] lg:col-span-8"
          style={{ fontVariationSettings: "'opsz' 72" }}
        >
          {person.summary}
        </p>
        <dl ref={facts} className="col-span-12 grid content-start gap-y-7 sm:grid-cols-2 sm:gap-x-10 lg:col-span-3 lg:col-start-10 lg:grid-cols-1 lg:pt-3">
          {sections.about.facts.map((f) => (
            <div key={f.label} className="grid grid-cols-[7.5rem_1fr] gap-x-4 lg:grid-cols-1 lg:gap-y-1">
              <dt className="mono text-muted">{f.label}</dt>
              <dd className="mono">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
