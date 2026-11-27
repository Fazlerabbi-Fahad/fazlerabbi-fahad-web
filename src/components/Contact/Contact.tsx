import { useEffect, useRef, useState } from 'react';
import { links } from '../../content';
import { Section } from '../Section/Section';
import styles from './Contact.module.css';

/** Fallback for browsers or embeds where the async Clipboard API is unavailable. */
function legacyCopy(text: string): boolean {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  field.remove();
  return ok;
}

export function Contact() {
  const [status, setStatus] = useState('');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(links.email);
      setStatus('Copied');
    } catch {
      setStatus(legacyCopy(links.email) ? 'Copied' : 'Copy failed. Select the address instead.');
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(''), 2000);
  }

  return (
    <Section id="contact" title="Get in touch">
      <p className={styles.lead}>
        I’m open to full-time software engineering roles. Email is the quickest way to reach me.
      </p>

      <div className={styles.emailRow}>
        <a href={`mailto:${links.email}`} className={styles.email}>
          {links.email}
        </a>
        <button type="button" className="btn btn-secondary btn-small no-print" onClick={copy}>
          Copy email
        </button>
        <span className={`meta ${styles.status}`} role="status" aria-live="polite">
          {status}
        </span>
      </div>

      <ul role="list" className={styles.links}>
        <li>
          <a href={links.github} target="_blank" rel="me noopener">
            GitHub<span aria-hidden="true"> ↗</span>
          </a>
        </li>
        <li>
          <a href={links.linkedin} target="_blank" rel="me noopener">
            LinkedIn<span aria-hidden="true"> ↗</span>
          </a>
        </li>
        <li className="no-print">
          <a href={links.resume} target="_blank" rel="noopener">
            Résumé (PDF)<span aria-hidden="true"> ↗</span>
          </a>
        </li>
      </ul>
    </Section>
  );
}
