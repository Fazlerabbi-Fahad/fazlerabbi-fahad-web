import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { useStore } from '../lib/store';
import { toastStore } from '../lib/app';
import { useMotionMode } from '../motion';

export function Toast() {
  const msg = useStore(toastStore);
  const policy = useMotionMode();
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = el.current;
    if (!node || !msg) return;
    const tl = gsap.timeline();
    if (policy.animate) {
      tl.fromTo(node, { autoAlpha: 0, y: policy.travel ? 16 : 0, filter: 'blur(6px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.6 })
        .to(node, { autoAlpha: 0, filter: 'blur(6px)', duration: 0.8, delay: 2.2 });
    } else {
      tl.set(node, { autoAlpha: 1 }).set(node, { autoAlpha: 0 }, 2.8);
    }
    return () => {
      tl.kill();
    };
  }, [msg, policy.animate, policy.travel]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-8 z-[75] flex justify-center px-4">
      <div role="status" aria-live="polite">
        <div ref={el} style={{ visibility: 'hidden' }} className="mono rounded-full bg-ink px-5 py-3 text-ground">
          {msg?.text}
        </div>
      </div>
    </div>
  );
}
