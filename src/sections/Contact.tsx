import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { revealFade, revealText } from '../lib/reveal';
import { toast } from '../lib/app';
import { useMotionMode } from '../motion';
import { Magnetic } from '../components/Magnetic';
import { links, sections } from '../content';

const external = [
  { label: 'GitHub', href: links.github },
  { label: 'LinkedIn', href: links.linkedin },
  { label: 'Résumé', href: links.resume },
];

export function Contact() {
  const policy = useMotionMode();
  const root = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      revealText(heading.current!, policy, { stagger: 0.07, duration: 1.6, start: 'top 82%' });
      revealFade(gsap.utils.toArray('[data-contact-fade]'), policy, { trigger: heading.current!, start: 'top 70%', delay: 0.4, stagger: 0.14, y: 18 });
    },
    { scope: root, dependencies: [policy.animate, policy.travel], revertOnUpdate: true },
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
      toast(sections.contact.copied);
    } catch {
      window.location.href = `mailto:${links.email}`;
    }
  };

  return (
    <section ref={root} id="contact" aria-labelledby="contact-title" className="on-dusk gutter relative flex min-h-[90svh] flex-col justify-center pb-16 pt-[16svh]">
      <p data-contact-fade className="mono text-muted">
        06 / {sections.contact.label}
      </p>
      <h2
        ref={heading}
        id="contact-title"
        className="mt-8 max-w-[14ch] font-display text-[clamp(3.25rem,9.5vw,9.5rem)] font-extralight italic leading-[0.95] tracking-[-0.02em]"
        style={{ fontVariationSettings: "'opsz' 144" }}
      >
        {sections.contact.heading}
      </h2>
      <p data-contact-fade className="mt-10 max-w-[44ch] text-[1.125rem]">
        {sections.contact.lead}
      </p>

      <div data-contact-fade className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-6">
        <Magnetic>
          <button
            type="button"
            onClick={copy}
            data-cursor="Copy"
            aria-label={`${sections.contact.cta}: copy ${links.email}`}
            className="inline-flex items-center gap-3 rounded-full bg-ink px-9 py-5 text-[1.0625rem] font-medium text-ground transition-colors duration-500 hover:bg-accent-ink"
          >
            <span data-magnetic-inner className="inline-flex items-center gap-3">
              {sections.contact.cta}
              <span aria-hidden="true" className="block size-1.5 rounded-full bg-accent" />
            </span>
          </button>
        </Magnetic>
        <a href={`mailto:${links.email}`} className="link" data-cursor="Write">
          {links.email}
        </a>
      </div>

      <ul data-contact-fade className="mono mt-14 flex flex-wrap gap-x-10 gap-y-4">
        {external.map((l) => (
          <li key={l.label}>
            <a href={l.href} target="_blank" rel="noopener noreferrer" className="link" data-cursor="Open">
              {l.label}
              <span aria-hidden="true"> ↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
