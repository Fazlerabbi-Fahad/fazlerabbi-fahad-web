import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';

/**
 * Shared, mutable scroll state. Read every frame by WebGL code, so it is a plain object rather
 * than React state. `day` runs from 0 (dawn, top of the page) to 1 (dusk, contact).
 */
export const scrollState = {
  day: 0,
  /** Smoothed scroll velocity in px per second (signed). */
  velocity: 0,
};

let lenis: Lenis | null = null;
/** Maps the page's raw scroll progress (0..1) onto the day (0..1). Pages set their own range. */
let dayRange: [number, number] = [0, 1];
let lastY = 0;
let lastT = 0;
let tickerOn = false;

export function setDayRange(from: number, to: number) {
  dayRange = [from, to];
  updateDay();
}

function updateDay() {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  // Reach full dusk slightly before the very bottom so the contact section is fully "evening".
  const p = Math.min(1, Math.max(0, window.scrollY / max / 0.94));
  scrollState.day = dayRange[0] + (dayRange[1] - dayRange[0]) * p;
}

function tick(time: number) {
  lenis?.raf(time * 1000);
  const y = window.scrollY;
  const dt = Math.max(1 / 240, time - lastT);
  const v = lastT ? (y - lastY) / dt : 0;
  scrollState.velocity += (v - scrollState.velocity) * 0.12;
  lastY = y;
  lastT = time;
  updateDay();
  document.documentElement.style.setProperty('--day', scrollState.day.toFixed(3));
}

/** Lenis smooth scroll wired to the GSAP ticker. Call with enabled=false to fall back to native scroll. */
export function initScroll(enabled: boolean) {
  if (!tickerOn) {
    gsap.ticker.add(tick);
    tickerOn = true;
  }
  if (enabled && !lenis) {
    lenis = new Lenis({ lerp: 0.08, smoothWheel: true, anchors: false });
    lenis.on('scroll', ScrollTrigger.update);
  } else if (!enabled && lenis) {
    lenis.destroy();
    lenis = null;
  }
}

export function getLenis() {
  return lenis;
}

export function scrollToY(y: number, opts: { immediate?: boolean; duration?: number } = {}) {
  if (lenis) {
    lenis.scrollTo(y, { immediate: opts.immediate, duration: opts.duration ?? 1.6, force: true });
  } else {
    window.scrollTo({ top: y, behavior: opts.immediate ? 'auto' : 'smooth' });
  }
}

export function scrollToElement(el: Element, opts: { immediate?: boolean } = {}) {
  const y = el.getBoundingClientRect().top + window.scrollY;
  scrollToY(y, opts);
}

export function stopScroll(stop: boolean) {
  if (lenis) {
    if (stop) lenis.stop();
    else lenis.start();
  }
  document.documentElement.classList.toggle('scroll-locked', stop);
}
