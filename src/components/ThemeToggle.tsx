import { useId } from 'react';
import { useStore } from '../lib/store';
import { themeStore, toggleTheme } from '../lib/theme';

/** Sun/moon control. The sun's rays fold into a crescent; colours ease over 1.2s with the page. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const theme = useStore(themeStore);
  const dusk = theme === 'dusk';
  const maskId = `moon-${useId().replace(/:/g, '')}`;
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dusk ? 'Switch to Morning theme' : 'Switch to Dusk theme'}
      title={dusk ? 'Morning' : 'Dusk'}
      data-cursor={dusk ? 'Morning' : 'Dusk'}
      className={`group relative inline-grid size-11 place-items-center rounded-full text-ink transition-colors duration-500 hover:text-accent-ink ${className}`}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <circle
            cx={dusk ? 16.5 : 30}
            cy={dusk ? 8 : -6}
            r="6"
            fill="black"
            style={{ transition: 'cx 1s cubic-bezier(0.22,1,0.36,1), cy 1s cubic-bezier(0.22,1,0.36,1)' }}
          />
        </mask>
        <circle
          cx="12"
          cy="12"
          r={dusk ? 7.5 : 4.5}
          fill="currentColor"
          mask={`url(#${maskId})`}
          style={{ transition: 'r 1s cubic-bezier(0.22,1,0.36,1)' }}
        />
        <g
          style={{
            transformOrigin: '12px 12px',
            transform: dusk ? 'rotate(-45deg) scale(0.4)' : 'none',
            opacity: dusk ? 0 : 1,
            transition: 'transform 1s cubic-bezier(0.22,1,0.36,1), opacity 0.6s',
          }}
        >
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1="12" y1="2.5" x2="12" y2="4.5" transform={`rotate(${i * 45} 12 12)`} strokeLinecap="round" />
          ))}
        </g>
      </svg>
    </button>
  );
}
