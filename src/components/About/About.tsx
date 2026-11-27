import { about } from '../../content';
import { Section } from '../Section/Section';
import styles from './About.module.css';

export function About() {
  return (
    <Section id="about" title="About">
      <div className={`grid ${styles.grid}`}>
        <div className={styles.copy}>
          {about.paragraphs.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
        <dl className={styles.facts}>
          {about.facts.map((f) => (
            <div key={f.term} className={styles.fact}>
              <dt className="meta">{f.term}</dt>
              <dd>{f.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
