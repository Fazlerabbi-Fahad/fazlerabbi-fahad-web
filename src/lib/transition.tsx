import { createContext, useCallback, useContext, useRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { gsap } from './gsap';
import { getMotion } from '../motion';
import { scrollToY, stopScroll } from './scroll';
import { homeScroll } from './app';

type GoOptions = { image?: HTMLElement | null };
type Go = (to: string, opts?: GoOptions) => void;

const TransitionContext = createContext<Go>(() => {});

/** Set when a case study is entered through the image-expand transition, so its header skips its own intro. */
export const arrival = { expanded: false };

/** Height of the case-study header image; must match CaseStudy's header (78svh). */
const HEADER_SVH = 78;

function headerTargetRect() {
  const probe = document.createElement('div');
  probe.style.cssText = `position:fixed;visibility:hidden;height:${HEADER_SVH}svh;width:100%;top:0;left:0`;
  document.body.appendChild(probe);
  const h = probe.offsetHeight;
  probe.remove();
  return { top: 0, left: 0, width: document.documentElement.clientWidth, height: h };
}

export function TransitionProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const curtain = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const pathRef = useRef(location.pathname);
  pathRef.current = location.pathname;

  const land = useCallback(
    (to: string) => {
      navigate(to);
      if (!to.includes('#')) scrollToY(0, { immediate: true });
      gsap.set(['#main', '#work-gl'], { opacity: 1 });
    },
    [navigate],
  );

  const go = useCallback<Go>(
    (to, opts = {}) => {
      if (busy.current) return;
      if (pathRef.current === '/') homeScroll.y = window.scrollY;
      const policy = getMotion();
      arrival.expanded = false;

      if (!policy.animate) {
        land(to);
        return;
      }
      busy.current = true;
      stopScroll(true);
      const finish = () => {
        busy.current = false;
        stopScroll(false);
      };

      const img = opts.image;
      const src = img instanceof HTMLImageElement ? img.currentSrc || img.src : null;
      if (img && src && policy.travel) {
        // Shared-element transition: the panel image grows into the case-study header.
        const r = img.getBoundingClientRect();
        const clone = document.createElement('img');
        clone.src = src;
        clone.alt = '';
        clone.setAttribute('aria-hidden', 'true');
        Object.assign(clone.style, {
          position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`,
          objectFit: 'cover', borderRadius: '4px', zIndex: '64', pointerEvents: 'none', margin: '0',
        });
        document.body.appendChild(clone);
        const t = headerTargetRect();
        gsap.to(['#main', '#work-gl'], { opacity: 0, duration: 0.5, ease: 'power2.out' });
        gsap.to(clone, {
          left: t.left, top: t.top, width: t.width, height: t.height, borderRadius: 0,
          duration: 0.9, ease: 'expo.inOut',
          onComplete: () => {
            arrival.expanded = true;
            land(to);
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                gsap.to(clone, { opacity: 0, duration: 0.6, ease: 'power2.out', onComplete: () => clone.remove() });
                finish();
              }),
            );
          },
        });
        return;
      }

      // Mist wipe: a soft, blurred-edge curtain rises through the page and away.
      const el = curtain.current!;
      const tl = gsap.timeline({ onComplete: finish });
      if (policy.travel) {
        tl.set(el, { yPercent: 100, autoAlpha: 1 })
          .to(el, { yPercent: 0, duration: 0.45, ease: 'power2.in' })
          .add(() => land(to))
          .to(el, { yPercent: -100, duration: 0.45, ease: 'power2.out', delay: 0.06 })
          .set(el, { autoAlpha: 0 });
      } else {
        tl.set(el, { yPercent: 0, autoAlpha: 0 })
          .to(el, { autoAlpha: 1, duration: 0.45, ease: 'power1.inOut' })
          .add(() => land(to))
          .to(el, { autoAlpha: 0, duration: 0.45, ease: 'power1.inOut', delay: 0.06 });
      }
    },
    [land],
  );

  return (
    <TransitionContext.Provider value={go}>
      {children}
      <div
        ref={curtain}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 z-[65]"
        style={{
          top: '-20vh',
          height: '140vh',
          visibility: 'hidden',
          background:
            'linear-gradient(to bottom, transparent 0%, var(--c-ground) 14%, var(--c-ground) 86%, transparent 100%)',
          filter: 'blur(6px)',
        }}
      />
    </TransitionContext.Provider>
  );
}

export const useTransitionNav = () => useContext(TransitionContext);

type TLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  to: string;
  /** Element whose image should expand into the next page's header. */
  image?: () => HTMLElement | null;
};

/** A real <a href> that runs the site transition on plain left-clicks. */
export function TransitionLink({ to, image, onClick, ...rest }: TLinkProps) {
  const go = useTransitionNav();
  return (
    <a
      href={to}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        go(to, { image: image?.() });
      }}
    />
  );
}
