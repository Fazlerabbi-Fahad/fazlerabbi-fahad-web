import { useEffect, useRef, useState } from 'react';
import { links, person } from '../../content';
import { useActiveSection } from '../../hooks/useActiveSection';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle';
import styles from './Header.module.css';

const NAV = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
] as const;
const IDS = NAV.map((n) => n.id);

export function Header() {
  const active = useActiveSection(IDS);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu on Escape (returning focus) or when the layout grows past mobile.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const mq = window.matchMedia('(min-width: 900px)');
    const onResize = () => mq.matches && setOpen(false);
    document.addEventListener('keydown', onKey);
    mq.addEventListener('change', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onResize);
    };
  }, [open]);

  const navLinks = NAV.map((item) => (
    <li key={item.id}>
      <a
        href={`#${item.id}`}
        className={styles.navLink}
        aria-current={active === item.id ? 'true' : undefined}
        onClick={() => setOpen(false)}
      >
        {item.label}
      </a>
    </li>
  ));

  return (
    <header role="banner" className={`${styles.header} ${scrolled || open ? styles.scrolled : ''}`}>
      <div className={`container ${styles.bar}`}>
        <a href="#top" className={styles.wordmark}>
          {person.name}
        </a>

        <nav aria-label="Primary" className={styles.desktopNav}>
          <ul role="list" className={styles.list}>
            {navLinks}
          </ul>
        </nav>

        <div className={styles.actions}>
          <ThemeToggle />
          <a
            href={links.resume}
            className={`btn btn-secondary btn-small ${styles.resume}`}
            target="_blank"
            rel="noopener"
          >
            Résumé
          </a>
          <button
            ref={buttonRef}
            type="button"
            className={styles.menuButton}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            <span className={styles.menuIcon} data-open={open} aria-hidden="true" />
            <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
          </button>
        </div>
      </div>

      <nav id="mobile-nav" aria-label="Primary" className={styles.mobileNav} hidden={!open}>
        <ul role="list" className={`container ${styles.mobileList}`}>
          {navLinks}
          <li>
            <a href={links.resume} className={styles.navLink} target="_blank" rel="noopener">
              Résumé (PDF)
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
