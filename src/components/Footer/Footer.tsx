import { person } from '../../content';
import styles from './Footer.module.css';

const updated = new Date(`${__BUILD_DATE__}T00:00:00Z`).toLocaleDateString('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function Footer() {
  return (
    <footer role="contentinfo" className={styles.footer}>
      <div className={`container meta ${styles.inner}`}>
        <p>
          © {new Date().getFullYear()} {person.name}
        </p>
        <p>Built with React &amp; Vite</p>
        <p>
          Last updated <time dateTime={__BUILD_DATE__}>{updated}</time>
        </p>
      </div>
    </footer>
  );
}
