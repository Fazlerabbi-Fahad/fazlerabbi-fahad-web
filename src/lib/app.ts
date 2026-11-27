import { useEffect } from 'react';
import { createStore } from './store';
import { person, site } from '../content';

/** True once the preloader has handed over to the hero (or was skipped). */
export const appReady = createStore(false);

/** Work-section WebGL: whether panels are near the viewport, and whether the image canvas failed. */
export const workGL = {
  active: createStore(false),
  failed: createStore(false),
};

/** Toast messages (polite live region). */
export const toastStore = createStore<{ id: number; text: string } | null>(null);
let toastId = 0;
export function toast(text: string) {
  toastStore.set({ id: ++toastId, text });
}

/** Where the home page was scrolled to when we left it, for back-navigation. */
export const homeScroll = { y: 0 };

function setMeta(selector: string, attr: string, value: string) {
  document.head.querySelector(selector)?.setAttribute(attr, value);
}

/** Per-route title, description and canonical URL. */
export function usePageMeta(title: string, description: string, path: string) {
  useEffect(() => {
    document.title = title;
    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:url"]', 'content', `${site.url}${path}`);
    setMeta('link[rel="canonical"]', 'href', `${site.url}${path}`);
  }, [title, description, path]);
}

export const defaultMeta = { title: site.title, description: site.description, name: person.name };
