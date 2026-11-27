import { lazy, Suspense, useEffect, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { ScrollTrigger } from '../lib/gsap';
import { defaultMeta, homeScroll, usePageMeta, workGL } from '../lib/app';
import { useStore } from '../lib/store';
import { scrollToElement, scrollToY, setDayRange } from '../lib/scroll';
import { webglSupported } from '../gl/GLBoundary';
import { useMotionMode } from '../motion';
import { Hero } from '../sections/Hero';
import { About } from '../sections/About';
import { Experience } from '../sections/Experience';
import { Work } from '../sections/Work';
import { Skills } from '../sections/Skills';
import { Now } from '../sections/Now';
import { Contact } from '../sections/Contact';

const WorkCanvas = lazy(() => import('../gl/WorkCanvas'));

export default function Home() {
  const policy = useMotionMode();
  const location = useLocation();
  const navType = useNavigationType();
  const [gl] = useState(webglSupported);
  // The image canvas (and three.js) loads the first time the work section comes near.
  const workNear = useStore(workGL.active);
  const [mountWorkGL, setMountWorkGL] = useState(false);
  if (workNear && !mountWorkGL) setMountWorkGL(true);
  usePageMeta(defaultMeta.title, defaultMeta.description, '/');

  useEffect(() => {
    setDayRange(0, 1);
    // Child sections have created their ScrollTriggers by now; measure, then land on the right spot.
    ScrollTrigger.refresh();
    const id = location.hash.slice(1);
    const target = id ? document.getElementById(id) : null;
    if (target) scrollToElement(target, { immediate: true });
    else if (navType === 'POP' && homeScroll.y) scrollToY(homeScroll.y, { immediate: true });
    // Only on arrival.
  }, []);

  return (
    <>
      {gl && policy.animate && mountWorkGL && (
        <Suspense fallback={null}>
          <WorkCanvas />
        </Suspense>
      )}
      <Hero />
      <About />
      <Experience />
      <Work />
      <Skills />
      <Now />
      <Contact />
    </>
  );
}
