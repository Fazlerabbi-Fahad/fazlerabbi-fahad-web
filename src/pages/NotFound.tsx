import { useEffect } from 'react';
import { usePageMeta } from '../lib/app';
import { setDayRange } from '../lib/scroll';
import { TransitionLink } from '../lib/transition';
import { person } from '../content';

export default function NotFound() {
  usePageMeta(`Not found · ${person.name}`, 'This page drifted away.', '/404');
  useEffect(() => setDayRange(0.5, 0.5), []);

  return (
    <section className="gutter flex min-h-[90svh] flex-col justify-center pt-32">
      <p className="mono text-muted">404</p>
      <h1 className="display-h2 mt-6 italic">This page drifted away.</h1>
      <p className="mt-8">
        <TransitionLink to="/" className="link">
          Back to the start
        </TransitionLink>
      </p>
    </section>
  );
}
