import { now } from '../../content';
import { Section } from '../Section/Section';
import styles from './Now.module.css';

export function Now() {
  return (
    <Section id="now" title="Now">
      <ul role="list" className={styles.list}>
        {now.map((n) => (
          <li key={n.title} className={`grid ${styles.row}`}>
            <p className={`meta ${styles.status}`}>{n.status}</p>
            <p className={styles.text}>
              <strong className={styles.title}>{n.title}</strong>
              <span className={styles.note}>{n.note}</span>
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
