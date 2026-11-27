import { Component, type ReactNode } from 'react';

/** If anything WebGL-related throws, render nothing: the CSS fallback underneath stays visible. */
export class GLBoundary extends Component<{ children: ReactNode; onError?: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('[stillwater] WebGL disabled, using the CSS fallback.', error);
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

let support: boolean | null = null;
export function webglSupported() {
  if (support !== null) return support;
  try {
    const c = document.createElement('canvas');
    support = !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    support = false;
  }
  return support;
}
