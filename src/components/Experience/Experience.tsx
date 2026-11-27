import { experience, isTodo } from '../../content';
import { Section } from '../Section/Section';
import styles from './Experience.module.css';

export function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ol role="list" className={styles.list}>
        {experience.map((job) => (
          <li key={job.company} className={`grid ${styles.item}`}>
            <p className={`meta ${styles.date}`}>
              <time>{job.start}</time> – <time>{job.end}</time>
            </p>
            <div className={styles.body}>
              <h3 className={styles.company}>{job.company}</h3>
              <p className={styles.role}>{job.role}</p>
              <ul className={styles.bullets}>
                {job.bullets.map((b) => (
                  <li key={b.text}>
                    {b.text}
                    {!isTodo(b.outcome) && `, ${b.outcome}`}.
                  </li>
                ))}
              </ul>
              <ul role="list" className="tags" aria-label="Technologies">
                {job.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
