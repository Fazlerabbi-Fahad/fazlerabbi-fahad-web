import { links, person } from '../../content';
import styles from './Hero.module.css';

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={`container ${styles.inner}`}>
        <p className="meta">Software Engineer · {person.location}</p>
        <h1 id="hero-heading" className={styles.title}>
          {person.headline}
        </h1>
        <p className={styles.sub}>{person.subline}</p>

        <div className={styles.ctas}>
          <a href="#projects" className="btn btn-primary">
            View projects
          </a>
          <a href={links.resume} className="btn btn-secondary" download>
            Download résumé
          </a>
        </div>

        <ul role="list" className={styles.links}>
          <li>
            <a href={links.github} rel="me noopener" target="_blank">
              GitHub
            </a>
          </li>
          <li>
            <a href={links.linkedin} rel="me noopener" target="_blank">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={`mailto:${links.email}`}>{links.email}</a>
          </li>
        </ul>

        <p className={styles.availability}>
          <span className={styles.dot} aria-hidden="true" />
          {person.availability}
        </p>
      </div>
    </section>
  );
}
