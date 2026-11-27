import { useLocation } from 'react-router-dom';
import { TransitionLink, useTransitionNav } from '../lib/transition';
import { scrollToElement, scrollToY } from '../lib/scroll';
import { ThemeToggle } from './ThemeToggle';
import { person } from '../content';

const nav = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About', hideSm: true },
  { id: 'contact', label: 'Contact' },
];

export function Header() {
  const { pathname } = useLocation();
  const go = useTransitionNav();
  const onHome = pathname === '/';

  const toSection = (e: React.MouseEvent, id: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (onHome) {
      const el = document.getElementById(id);
      if (el) scrollToElement(el);
    } else {
      go(`/#${id}`);
    }
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
      {/* Soft scrim so the header stays legible over content. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-28"
        style={{ background: 'linear-gradient(to bottom, var(--c-scrim), transparent)' }}
      />
      <div className="gutter relative flex items-center justify-between py-4">
        <TransitionLink
          to="/"
          onClick={(e) => {
            if (onHome) {
              e.preventDefault();
              scrollToY(0);
            }
          }}
          className="pointer-events-auto font-display text-[1.375rem] font-light italic leading-none"
          aria-label={`${person.name}, home`}
        >
          {person.shortName}
          <span className="text-accent">.</span>
        </TransitionLink>
        <nav aria-label="Primary" className="pointer-events-auto">
          <ul className="flex items-center gap-1 sm:gap-3">
            {nav.map((item) => (
              <li key={item.id} className={item.hideSm ? 'hidden sm:block' : undefined}>
                <a href={`/#${item.id}`} onClick={(e) => toSection(e, item.id)} className="mono inline-block px-2 py-3 transition-colors duration-500 hover:text-accent-ink">
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <ThemeToggle />
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
