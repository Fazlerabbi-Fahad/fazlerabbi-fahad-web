import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

// Mobile browsers resize the viewport as the URL bar shows/hides; don't recalculate on that.
ScrollTrigger.config({ ignoreMobileResize: true });

gsap.defaults({ ease: 'power3.out', duration: 1.2 });

// Keep animation time tied to the wall clock, so a long frame (e.g. a shader compiling) cannot stretch the preloader.
gsap.ticker.lagSmoothing(0);

export { gsap, ScrollTrigger, SplitText, useGSAP };
