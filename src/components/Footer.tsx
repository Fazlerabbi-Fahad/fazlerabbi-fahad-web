import { DhakaTime } from './DhakaTime';
import { ThemeToggle } from './ThemeToggle';
import { person } from '../content';

export function Footer() {
  return (
    <footer className="on-dusk gutter relative z-[2] pb-8 pt-10">
      <div className="mono flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-muted">
        <DhakaTime />
        <ThemeToggle className="-my-2" />
        <p>
          © {new Date().getFullYear()} {person.name}
        </p>
      </div>
    </footer>
  );
}
