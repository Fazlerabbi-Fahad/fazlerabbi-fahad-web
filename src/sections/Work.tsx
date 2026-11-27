import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { revealFade, revealText } from '../lib/reveal';
import { scrollToY } from '../lib/scroll';
import { useStore } from '../lib/store';
import { workGL } from '../lib/app';
import { TransitionLink } from '../lib/transition';
import { webglSupported } from '../gl/GLBoundary';
import { useMotionMode } from '../motion';
import { projects, sections, type Project } from '../content';

const GLImage = lazy(() => import('../gl/GLImage'));

const pad = (n: number) => String(n).padStart(2, '0');

function Panel({ project, index, near, horizontal }: { project: Project; index: number; near: boolean; horizontal: boolean }) {
  const policy = useMotionMode();
  const failed = useStore(workGL.failed);
  const [glReady, setGlReady] = useState(false);
  const hover = useRef(0);
  const img = useRef<HTMLImageElement>(null);
  const useGL = webglSupported() && !failed && policy.animate;

  return (
    <li
      data-panel
      className={horizontal ? 'w-[min(56vw,calc((100svh_-_27rem)_*_1.6))] shrink-0' : 'w-full max-w-5xl'}
    >
      <TransitionLink
        to={`/work/${project.slug}`}
        image={() => img.current}
        data-cursor="View"
        data-panel-link
        className="group block rounded-[4px]"
        onPointerEnter={() => (hover.current = 1)}
        onPointerLeave={() => (hover.current = 0)}
        onFocus={() => (hover.current = 1)}
        onBlur={() => (hover.current = 0)}
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-[4px] bg-surface/40">
          <img
            ref={img}
            src={project.images.cover.src}
            alt=""
            loading={index < 2 ? 'eager' : 'lazy'}
            decoding="async"
            width={1600}
            height={1000}
            className="absolute inset-0 size-full object-cover transition-opacity duration-700"
            style={{ opacity: useGL && glReady && !failed ? 0 : 1 }}
          />
          {useGL && near && (
            <Suspense fallback={null}>
              <GLImage src={project.images.cover.src} hover={hover} onReady={() => setGlReady(true)} strength={policy.mobile ? 0.5 : 1} />
            </Suspense>
          )}
        </div>
        <div data-panel-text className="mono mt-6 flex items-baseline justify-between gap-4 text-muted">
          <span>
            {pad(index + 1)} · {project.year}
          </span>
          <span>{project.status}</span>
        </div>
        <h3 data-panel-text className="mt-3 font-display text-[clamp(2.25rem,4.4vw,4.25rem)] font-extralight leading-[1.02] tracking-[-0.015em]">
          <span className="bg-[linear-gradient(var(--c-accent),var(--c-accent))] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-1000 ease-[var(--ease-calm)] group-hover:bg-[length:100%_1px] group-focus-visible:bg-[length:100%_1px]">
            {project.title}
          </span>
        </h3>
        <p data-panel-text className="mt-4 max-w-[46ch]">
          {project.summary}
        </p>
        <p data-panel-text className="mono mt-4 text-muted">
          {project.stack.join(' · ')}
        </p>
      </TransitionLink>
    </li>
  );
}

/** Signature section: pinned horizontal scroll on desktop, a calm vertical stack on phones. */
export function Work() {
  const policy = useMotionMode();
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [current, setCurrent] = useState(0);
  const [near, setNear] = useState(false);
  const horizontal = !policy.mobile && policy.animate;
  const total = projects.length;

  // Lazy-load textures and run the image canvas only while the section is close.
  useEffect(() => {
    const el = root.current!;
    const io = new IntersectionObserver(([e]) => {
      workGL.active.set(e.isIntersecting);
      if (e.isIntersecting) setNear(true);
    }, { rootMargin: '60% 0px' });
    io.observe(el);
    return () => {
      io.disconnect();
      workGL.active.set(false);
    };
  }, []);

  useGSAP(
    () => {
      if (heading.current) revealText(heading.current, policy, { stagger: 0.06 });
      const panels = gsap.utils.toArray<HTMLElement>('[data-panel]');
      trigger.current = null;

      if (!horizontal) {
        panels.forEach((p) => revealFade(p, policy, { trigger: p, y: 40, duration: 1.5 }));
        return;
      }

      revealFade(gsap.utils.toArray('[data-panel-text]'), policy, { trigger: root.current!, start: 'top 55%', stagger: 0.05, y: 16 });

      const t = rail.current!;
      const distance = () => Math.max(0, t.scrollWidth - document.documentElement.clientWidth);
      let last = -1;
      gsap.to(t, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: pin.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onRefresh: (self) => (trigger.current = self),
          onUpdate: (self) => {
            trigger.current = self;
            // The current panel is the one whose centre is nearest the middle of the screen.
            const x = self.progress * distance();
            const mid = document.documentElement.clientWidth / 2;
            let i = 0;
            let best = Infinity;
            panels.forEach((p, n) => {
              const d = Math.abs(p.offsetLeft + p.offsetWidth / 2 - x - mid);
              if (d < best) {
                best = d;
                i = n;
              }
            });
            if (i !== last) {
              last = i;
              setCurrent(i);
            }
          },
        },
      });
    },
    { scope: root, dependencies: [horizontal, policy.animate, policy.travel], revertOnUpdate: true },
  );

  /** Bring panel i into view by scrolling the page to the matching point of the pinned scroll. */
  const showPanel = (i: number, immediate = false) => {
    const st = trigger.current;
    const t = track.current;
    if (!horizontal || !st || !t) return;
    const panel = t.children[i] as HTMLElement | undefined;
    if (!panel) return;
    const distance = st.end - st.start;
    const vw = document.documentElement.clientWidth;
    const targetX = panel.offsetLeft - (vw - panel.offsetWidth) / 2;
    const progress = Math.min(1, Math.max(0, targetX / Math.max(1, distance)));
    scrollToY(st.start + distance * progress, { immediate, duration: 1.2 });
  };

  const onFocus = (e: React.FocusEvent<HTMLUListElement>) => {
    // The browser may try to scroll the clipped track itself; undo that and scroll the page instead.
    if (pin.current) pin.current.scrollLeft = 0;
    // Mouse clicks also focus links; only keyboard focus should move the page.
    if (!(e.target as HTMLElement).matches(':focus-visible')) return;
    const links = Array.from(track.current!.querySelectorAll<HTMLElement>('[data-panel-link]'));
    const i = links.indexOf(e.target as HTMLElement);
    if (i >= 0) showPanel(i, !policy.animate);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(e.key)) return;
    const links = Array.from(track.current!.querySelectorAll<HTMLElement>('[data-panel-link]'));
    const i = links.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault();
    const next =
      e.key === 'Home' ? 0
      : e.key === 'End' ? links.length - 1
      : e.key === 'ArrowRight' || e.key === 'ArrowDown' ? Math.min(links.length - 1, i + 1)
      : Math.max(0, i - 1);
    links[next].focus({ preventScroll: true });
  };

  return (
    <section ref={root} id="work" aria-labelledby="work-title" className="relative">
      <div
        ref={pin}
        className={horizontal ? 'relative flex h-[100svh] flex-col justify-center overflow-hidden pb-14 pt-24' : 'py-[14svh]'}
      >
        <p className="sr-only" id="work-hint">
          {sections.work.hint}
        </p>

        {/* The rail moves sideways: the heading leads, the panels follow. */}
        <div ref={rail} className={horizontal ? 'gutter relative flex w-max items-start gap-[clamp(2.5rem,6vw,7rem)] will-change-transform' : 'gutter'}>
          <div className={horizontal ? 'w-[min(26vw,24rem)] shrink-0 pt-2' : ''}>
            <p className="mono text-muted">03 / {sections.work.label}</p>
            <h2 ref={heading} id="work-title" className="display-h2 mt-4">
              {sections.work.heading}
            </h2>
          </div>

          <ul
            ref={track}
            aria-describedby={horizontal ? 'work-hint' : undefined}
            onFocus={onFocus}
            onKeyDown={onKeyDown}
            className={horizontal ? 'flex items-start gap-[clamp(2.5rem,6vw,7rem)]' : 'mt-14 flex flex-col gap-24'}
          >
            {projects.map((p, i) => (
              <Panel key={p.slug} project={p} index={i} near={near} horizontal={horizontal} />
            ))}
          </ul>
        </div>

        {horizontal && (
          <div aria-hidden="true" className="gutter absolute inset-x-0 bottom-8 flex items-center gap-6">
            <span className="mono text-muted">
              <span className="text-ink">{pad(current + 1)}</span> / {pad(total)}
            </span>
            <div className="h-px flex-1 bg-line/20">
              <div
                className="h-full bg-accent transition-[width] duration-1000 ease-[var(--ease-calm)]"
                style={{ width: `${((current + 1) / total) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
