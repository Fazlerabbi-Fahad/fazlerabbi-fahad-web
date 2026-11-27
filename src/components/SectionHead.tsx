import { useRef } from 'react';
import { useGSAP } from '../lib/gsap';
import { revealFade, revealText } from '../lib/reveal';
import { useMotionMode } from '../motion';

/** Mono index label + large Fraunces heading that rises line by line from masks. */
export function SectionHead({ index, label, heading, id }: { index: string; label: string; heading?: string; id: string }) {
  const policy = useMotionMode();
  const root = useRef<HTMLDivElement>(null);
  const h = useRef<HTMLHeadingElement>(null);
  const l = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      revealFade(l.current, policy, { y: 12 });
      if (h.current) revealText(h.current, policy, { stagger: 0.06 });
    },
    { scope: root, dependencies: [policy.animate, policy.travel], revertOnUpdate: true },
  );

  return (
    <div ref={root}>
      {heading ? (
        <>
          <p ref={l} className="mono text-muted">
            {index} / {label}
          </p>
          <h2 ref={h} id={id} className="display-h2 mt-6 max-w-[16ch]">
            {heading}
          </h2>
        </>
      ) : (
        <h2 ref={l} id={id} className="mono text-muted">
          {index} / {label}
        </h2>
      )}
    </div>
  );
}
