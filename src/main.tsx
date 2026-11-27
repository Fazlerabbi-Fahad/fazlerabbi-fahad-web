import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import './styles/tokens.css';
import './styles/global.css';
import './styles/print.css';
import { App } from './App';
import * as content from './content';

document.documentElement.classList.add('js');

if (import.meta.env.DEV) {
  // List every unfilled TODO so they're easy to find.
  const todos: string[] = [];
  const walk = (value: unknown, path: string) => {
    if (typeof value === 'string' && value.trim().startsWith('TODO'))
      todos.push(`${path}: ${value}`);
    else if (value && typeof value === 'object')
      for (const [k, v] of Object.entries(value)) walk(v, `${path}.${k}`);
  };
  walk(content, 'content');
  if (todos.length) console.info(`[content.ts] ${todos.length} TODOs\n${todos.join('\n')}`);
}

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
