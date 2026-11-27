import { isTodo, projects, showImagePlaceholders, type Project } from '../../content';
import { Section } from '../Section/Section';
import styles from './Projects.module.css';

function Card({ project }: { project: Project }) {
  const live = isTodo(project.live) ? undefined : project.live;
  const code = isTodo(project.code) ? undefined : project.code;

  return (
    <article className={styles.card} aria-labelledby={`p-${slug(project.title)}`}>
      {project.image ? (
        <img
          className={styles.media}
          src={project.image.src}
          alt={project.image.alt}
          width={1600}
          height={1000}
          loading="lazy"
          decoding="async"
        />
      ) : (
        showImagePlaceholders && (
          <div className={`${styles.media} ${styles.placeholder}`} aria-hidden="true">
            <span className="meta">{project.title}</span>
          </div>
        )
      )}

      <div className={styles.body}>
        <div className={styles.head}>
          <h3 id={`p-${slug(project.title)}`} className={styles.title}>
            {project.title}
          </h3>
          <p className={`meta ${styles.meta}`}>
            <span>{project.year}</span>
            <span className={styles.chip}>{project.status}</span>
          </p>
        </div>

        <p className={styles.problem}>{project.problem}</p>

        <ul className={styles.built}>
          {project.built.map((b) => (
            <li key={b}>{b}.</li>
          ))}
        </ul>

        <ul role="list" className="tags" aria-label="Technologies">
          {project.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>

        {(live || code) && (
          <p className={styles.links}>
            {live && (
              <a href={live} target="_blank" rel="noopener">
                Live<span aria-hidden="true"> ↗</span>
                <span className="visually-hidden"> site for {project.title}</span>
              </a>
            )}
            {code && (
              <a href={code} target="_blank" rel="noopener">
                Code<span aria-hidden="true"> ↗</span>
                <span className="visually-hidden"> for {project.title}</span>
              </a>
            )}
          </p>
        )}
      </div>
    </article>
  );
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export function Projects() {
  return (
    <Section id="projects" title="Selected projects">
      <div className={styles.grid}>
        {projects.map((p) => (
          <Card key={p.title} project={p} />
        ))}
      </div>
    </Section>
  );
}
