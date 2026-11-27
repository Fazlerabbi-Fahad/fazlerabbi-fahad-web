import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { useMotionMode } from '../motion';

const INTERACTIVE = 'a, button, [role="button"], [data-cursor], summary, label';

function CursorInner({ trail }: { trail: boolean }) {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const circle = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const d = dot.current!;
    const r = ring.current!;
    const c = circle.current!;
    const l = label.current!;
    document.documentElement.classList.add('has-cursor');

    gsap.set([d, r], { xPercent: -50, yPercent: -50, opacity: 0 });
    const dx = gsap.quickTo(d, 'x', { duration: 0.12, ease: 'power3' });
    const dy = gsap.quickTo(d, 'y', { duration: 0.12, ease: 'power3' });
    const rx = gsap.quickTo(r, 'x', { duration: trail ? 0.7 : 0.12, ease: 'power3' });
    const ry = gsap.quickTo(r, 'y', { duration: trail ? 0.7 : 0.12, ease: 'power3' });
    let visible = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (!visible) {
        visible = true;
        gsap.set([d, r], { x: e.clientX, y: e.clientY });
        gsap.to([d, r], { opacity: 1, duration: 0.4 });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    };

    const setState = (target: Element | null) => {
      const el = target?.closest(INTERACTIVE) as HTMLElement | null;
      const word = el?.dataset.cursor ?? '';
      gsap.to(c, {
        scale: word ? 2.4 : el ? 1.5 : 1,
        backgroundColor: word ? 'var(--c-accent)' : 'rgba(0,0,0,0)',
        borderColor: el ? 'var(--c-accent)' : 'var(--c-line)',
        duration: 0.5,
        ease: 'power3.out',
      });
      gsap.to(d, { scale: el ? 0 : 1, duration: 0.3 });
      if (word) l.textContent = word;
      gsap.to(l, { opacity: word ? 1 : 0, duration: 0.3 });
    };

    const onOver = (e: PointerEvent) => setState(e.target as Element);
    const onLeave = () => {
      visible = false;
      gsap.to([d, r], { opacity: 0, duration: 0.4 });
    };
    const onDown = () => gsap.to(c, { scale: '-=0.15', duration: 0.2 });
    const onUp = (e: PointerEvent) => setState(e.target as Element);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver);
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, [trail]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80]">
      <div ref={ring} className="fixed left-0 top-0 grid size-9 place-items-center">
        <div ref={circle} className="absolute inset-0 rounded-full border" style={{ borderColor: 'var(--c-line)' }} />
        <span ref={label} className="mono relative text-[0.5625rem] text-ground opacity-0" style={{ letterSpacing: '0.12em' }} />
      </div>
      <div ref={dot} className="fixed left-0 top-0 size-[6px] rounded-full bg-accent" />
    </div>
  );
}

/** Desktop-only cursor: a sage dot and a slow-trailing ring that grows over links and can show a word. */
export function Cursor() {
  const policy = useMotionMode();
  if (!policy.cursor || !policy.animate) return null;
  return <CursorInner trail={policy.travel} />;
}
