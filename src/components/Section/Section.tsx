import type { ReactNode } from 'react';
import { useReveal } from '../../hooks/useReveal';
import styles from './Section.module.css';

interface Props {
  id: string;
  title: string;
  children: ReactNode;
  /** Use a quieter band background. */
  band?: boolean;
}

export function Section({ id, title, children, band = false }: Props) {
  const ref = useReveal<HTMLDivElement>();
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className={band ? styles.band : styles.section}>
      <div className="container">
        <h2 id={headingId} className={styles.heading}>
          {title}
        </h2>
        <div ref={ref} data-reveal="pending">
          {children}
        </div>
      </div>
    </section>
  );
}
