import { gsap, SplitText } from './gsap';
import type { MotionPolicy } from '../motion';

/**
 * Reveal helpers. Initial (hidden) states are always set from JS with gsap.set, never in CSS, so if
 * scripts fail the content is simply visible. Every revealed element is also registered with a
 * safety net: if it sits in the viewport for 3 seconds without its animation having started, it is
 * forced visible.
 */

const SAFETY_MS = 3000;
const timers = new WeakMap<Element, number>();

const isRevealed = (el: Element) => (el as HTMLElement).dataset.revealed === '1';

function markRevealed(el: Element) {
  (el as HTMLElement).dataset.revealed = '1';
  const t = timers.get(el);
  if (t) window.clearTimeout(t);
  safety?.unobserve(el);
}

function forceReveal(el: Element) {
  if (isRevealed(el) || !el.isConnected) return;
  const targets = [el, ...Array.from(el.querySelectorAll<HTMLElement>('[style]'))];
  gsap.killTweensOf(targets);
  gsap.set(targets, { clearProps: 'opacity,visibility,filter,transform,clipPath' });
  markRevealed(el);
}

const safety =
  typeof window !== 'undefined' && 'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const el = entry.target;
            if (!el.isConnected) {
              safety?.unobserve(el);
              continue;
            }
            const pending = timers.get(el);
            if (entry.isIntersecting && !isRevealed(el)) {
              if (!pending) timers.set(el, window.setTimeout(() => forceReveal(el), SAFETY_MS));
            } else if (pending) {
              window.clearTimeout(pending);
              timers.delete(el);
            }
          }
        },
        { rootMargin: '-8% 0px -18% 0px' },
      )
    : null;

function guard(el: Element) {
  (el as HTMLElement).dataset.reveal = '';
  safety?.observe(el);
}

type RevealOpts = {
  /** Play when scrolled into view (default) or immediately. */
  scroll?: boolean;
  trigger?: Element;
  start?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  /** Vertical drift in px for full motion. */
  y?: number;
};

/** SplitText reveal: lines rise from masks, words go from blur(8px) to clear. Returns the SplitText (or null). */
export function revealText(el: HTMLElement, policy: MotionPolicy, opts: RevealOpts = {}) {
  if (!policy.animate) return null;
  guard(el);
  const { scroll = true, trigger = el, start = 'top 86%', delay = 0, stagger = 0.035, duration = 1.5 } = opts;
  return SplitText.create(el, {
    type: 'lines,words',
    mask: 'lines',
    // Spans keep the text inline inside its <p>/<h2>, so screen readers read it as written.
    tag: 'span',
    aria: 'none',
    linesClass: 'split-line',
    autoSplit: true,
    onSplit(self) {
      if (isRevealed(el)) return;
      gsap.set(self.words, policy.travel
        ? { yPercent: 110, opacity: 0, filter: 'blur(8px)' }
        : { opacity: 0, filter: 'blur(8px)' });
      return gsap.to(self.words, {
        yPercent: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration,
        ease: 'expo.out',
        stagger,
        delay,
        scrollTrigger: scroll ? { trigger, start, once: true } : undefined,
        onStart: () => markRevealed(el),
        onComplete: () => gsap.set(self.words, { clearProps: 'filter' }),
      });
    },
  });
}

/** Soft fade + drift + un-blur for blocks of content. */
export function revealFade(targets: gsap.TweenTarget, policy: MotionPolicy, opts: RevealOpts = {}) {
  if (!policy.animate) return null;
  const els = gsap.utils.toArray<HTMLElement>(targets);
  if (!els.length) return null;
  const { scroll = true, trigger = els[0], start = 'top 88%', delay = 0, stagger = 0.12, duration = 1.4, y = 28 } = opts;
  els.forEach(guard);
  gsap.set(els, { opacity: 0, y: policy.travel ? y : 0, filter: 'blur(6px)' });
  return gsap.to(els, {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    duration,
    stagger,
    delay,
    ease: 'power3.out',
    scrollTrigger: scroll ? { trigger, start, once: true } : undefined,
    onStart: () => els.forEach(markRevealed),
    onComplete: () => gsap.set(els, { clearProps: 'filter' }),
  });
}

/** Register an element whose hidden state is managed elsewhere, so the safety net covers it too. */
export function protect(el: Element) {
  guard(el);
  return () => markRevealed(el);
}
