import { skills } from '../../content';
import { Section } from '../Section/Section';
import styles from './Skills.module.css';

export function Skills() {
  return (
    <Section id="skills" title="Skills">
      <dl className={styles.list}>
        {skills.map((s) => (
          <div key={s.group} className={`grid ${styles.row}`}>
            <dt className={`meta ${styles.term}`}>{s.group}</dt>
            <dd className={styles.items}>{s.items.join(', ')}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
