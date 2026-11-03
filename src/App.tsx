import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ScrollTrigger } from './lib/gsap';
import { initScroll } from './lib/scroll';
import { TransitionProvider } from './lib/transition';
import { getMotion, useMotionMode } from './motion';
import { useStore } from './lib/store';
import { appReady } from './lib/app';
import { webglSupported } from './gl/GLBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Preloader } from './components/Preloader';
import { Cursor } from './components/Cursor';
import { Toast } from './components/Toast';
import Home from './pages/Home';

const Background = lazy(() => import('./gl/Background'));
const CaseStudy = lazy(() => import('./pages/CaseStudy'));
const NotFound = lazy(() => import('./pages/NotFound'));

/**
 * Load the WebGL field after the first screen is up: on desktop when the browser is idle, on phones on
 * the first interaction (or after a few quiet seconds). The CSS field shows the same colours meanwhile.
 */
function useDeferredGL(enabled: boolean) {
  const ready = useStore(appReady);
  const [load, setLoad] = useState(false);
  useEffect(() => {
    if (!enabled || !ready || load) return;
    const { mobile, finePointer } = getMotion();
    let idle = 0;
    const hasIdle = typeof window.requestIdleCallback === 'function';
    const go = () => setLoad(true);
    const whenIdle = () => {
      idle = hasIdle ? window.requestIdleCallback(go, { timeout: 1500 }) : window.setTimeout(go, 300);
    };
    if (!mobile && finePointer) {
      whenIdle();
      return () => (hasIdle ? window.cancelIdleCallback(idle) : window.clearTimeout(idle));
    }
    const events = ['pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'] as const;
    events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    const timer = window.setTimeout(whenIdle, 4000);
    return () => {
      events.forEach((e) => window.removeEventListener(e, go));
      window.clearTimeout(timer);
    };
  }, [enabled, ready, load]);
  return load;
}

export default function App() {
  const policy = useMotionMode();
  const [gl] = useState(webglSupported);
  const loadGL = useDeferredGL(gl);

  useEffect(() => {
    initScroll(policy.lenis);
  }, [policy.lenis]);

  // Recalculate scroll positions once fonts and images have settled.
  useEffect(() => {
    let t = 0;
    const refresh = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    };
    if (document.fonts?.status !== 'loaded') document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);
    return () => window.removeEventListener('load', refresh);
  }, []);

  return (
    <TransitionProvider>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="day-field" aria-hidden="true">
        <i className="dawn" />
        <i className="dusk" />
      </div>
      {loadGL && (
        <Suspense fallback={null}>
          <Background />
        </Suspense>
      )}
      <div className="grain" aria-hidden="true" />
      <Header />
      <main id="main" tabIndex={-1} className="relative z-[2] outline-none">
        <Suspense fallback={<div className="min-h-[100svh]" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/work/:slug" element={<CaseStudy />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <Preloader />
      <Cursor />
      <Toast />
    </TransitionProvider>
  );
}
