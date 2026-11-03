import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from '../lib/gsap';
import { useMotionMode } from '../motion';

/**
 * Pulls its child toward the cursor when the pointer is within `radius` px of it, then springs back.
 * The element marked [data-magnetic-inner] travels a little further for depth.
 */
export function Magnetic({ children, radius = 80, strength = 0.32, className = '' }: { children: ReactNode; radius?: number; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const policy = useMotionMode();
  const enabled = policy.magnetic && policy.animate;

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const inner = el.querySelector<HTMLElement>('[data-magnetic-inner]');
    const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3.out' });
    const ixTo = inner ? gsap.quickTo(inner, 'x', { duration: 0.9, ease: 'power3.out' }) : null;
    const iyTo = inner ? gsap.quickTo(inner, 'y', { duration: 0.9, ease: 'power3.out' }) : null;
    let active = false;

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const tx = Number(gsap.getProperty(el, 'x')) || 0;
      const ty = Number(gsap.getProperty(el, 'y')) || 0;
      const cx = r.left - tx + r.width / 2;
      const cy = r.top - ty + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const outside = Math.max(Math.abs(dx) - r.width / 2, Math.abs(dy) - r.height / 2, 0);
      if (outside < radius) {
        active = true;
        xTo(dx * strength);
        yTo(dy * strength);
        ixTo?.(dx * strength * 0.4);
        iyTo?.(dy * strength * 0.4);
      } else if (active) {
        active = false;
        const targets = inner ? [el, inner] : [el];
        gsap.killTweensOf(targets);
        gsap.to(targets, { x: 0, y: 0, duration: 1.4, ease: 'elastic.out(1, 0.5)' });
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      gsap.set(inner ? [el, inner] : [el], { clearProps: 'transform' });
    };
  }, [enabled, radius, strength]);

  return (
    <div ref={ref} className={`inline-block will-change-transform ${className}`}>
      {children}
    </div>
  );
}
