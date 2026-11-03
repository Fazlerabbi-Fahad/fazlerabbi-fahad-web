import { createStore } from './store';

export type Theme = 'morning' | 'dusk';
const KEY = 'stillwater-theme';

function initial(): Theme {
  if (typeof document === 'undefined') return 'morning';
  return document.documentElement.dataset.theme === 'dusk' ? 'dusk' : 'morning';
}

export const themeStore = createStore<Theme>(initial());

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dusk' ? '#121816' : '#F3F1EA');
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* storage unavailable: theme still applies for this visit */
  }
  themeStore.set(theme);
}

export const toggleTheme = () => setTheme(themeStore.get() === 'dusk' ? 'morning' : 'dusk');

/** Concrete colours, for places that cannot use CSS variables (GSAP colour tweens, WebGL). */
export const palette = {
  morning: { ground: '#F3F1EA', surface: '#E8E6DD', ink: '#1F2A26', muted: '#5E6863', accent: '#6E8F7A' },
  dusk: { ground: '#121816', surface: '#1A2320', ink: '#E6E9E2', muted: '#95A29B', accent: '#9DBBA6' },
} as const;
