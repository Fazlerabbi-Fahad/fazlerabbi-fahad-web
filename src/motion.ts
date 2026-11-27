/**
 * Motion policy for the whole site.
 *
 * MOTION_MODE
 *   "soften" (default) — honour the OS "reduce motion" setting by removing parallax, Lenis smooth
 *                        scrolling, letter floating, cursor ripples and large travel, while keeping
 *                        reveals, fades, the (slower) shader and the work section.
 *   "full"             — ignore the OS setting; everything moves.
 *   "strict"           — no animation at all; everything is shown in its final state.
 *
 * For testing you can override the mode with a query string: ?motion=full | soften | strict
 *
 * This is the ONLY module that calls matchMedia. Components read the result through useMotionMode().
 */
import { createStore, useStore } from './lib/store';

export type MotionMode = 'soften' | 'full' | 'strict';

export const MOTION_MODE: MotionMode = 'soften';

export type MotionPolicy = {
  mode: MotionMode;
  /** The OS asks for reduced motion. */
  osReduced: boolean;
  /** Any animation at all. False only in strict mode. */
  animate: boolean;
  /** Reduced variant is active (soften + OS preference). Use opacity instead of travel. */
  reduced: boolean;
  lenis: boolean;
  parallax: boolean;
  letterFloat: boolean;
  /** Movement over long distances (masks rising, panels sliding, curtains travelling). */
  travel: boolean;
  ripples: boolean;
  /** Continuously drifting rows (skills). */
  drift: boolean;
  cursor: boolean;
  magnetic: boolean;
  /** Multiplier for the background shader's flow speed. */
  shaderSpeed: number;
  finePointer: boolean;
  mobile: boolean;
};

const queries = {
  reduced: '(prefers-reduced-motion: reduce)',
  fine: '(hover: hover) and (pointer: fine)',
  mobile: '(max-width: 767px)',
} as const;

function readMode(): MotionMode {
  if (typeof window === 'undefined') return MOTION_MODE;
  const q = new URLSearchParams(window.location.search).get('motion');
  return q === 'full' || q === 'soften' || q === 'strict' ? q : MOTION_MODE;
}

function derive(mode: MotionMode, osReduced: boolean, finePointer: boolean, mobile: boolean): MotionPolicy {
  if (mode === 'strict') {
    return {
      mode, osReduced, animate: false, reduced: true, lenis: false, parallax: false, letterFloat: false,
      travel: false, ripples: false, drift: false, cursor: false, magnetic: false, shaderSpeed: 0,
      finePointer, mobile,
    };
  }
  const reduced = mode === 'soften' && osReduced;
  return {
    mode,
    osReduced,
    animate: true,
    reduced,
    lenis: !reduced,
    parallax: !reduced,
    letterFloat: !reduced,
    travel: !reduced,
    ripples: !reduced && !mobile && finePointer,
    drift: !reduced,
    cursor: finePointer,
    magnetic: finePointer,
    shaderSpeed: reduced ? 0.45 : 1,
    finePointer,
    mobile,
  };
}

function compute(): MotionPolicy {
  if (typeof window === 'undefined' || !window.matchMedia) return derive(MOTION_MODE, false, false, false);
  return derive(
    readMode(),
    window.matchMedia(queries.reduced).matches,
    window.matchMedia(queries.fine).matches,
    window.matchMedia(queries.mobile).matches,
  );
}

export const motionStore = createStore<MotionPolicy>(compute());

if (typeof window !== 'undefined' && window.matchMedia) {
  const update = () => motionStore.set(compute());
  Object.values(queries).forEach((q) => window.matchMedia(q).addEventListener('change', update));
}

/** Read the motion policy outside React (GSAP helpers, shaders). */
export const getMotion = () => motionStore.get();

/** The one hook every component uses to decide how to move. */
export function useMotionMode(): MotionPolicy {
  return useStore(motionStore);
}
