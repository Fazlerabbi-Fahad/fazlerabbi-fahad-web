import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Vector2, Vector3, Vector4, type ShaderMaterial } from 'three';
import { motionStore, useMotionMode } from '../motion';
import { themeStore } from '../lib/theme';
import { scrollState } from '../lib/scroll';
import { colorsAt, dayPalettes, lerpInto, type RGB } from './colors';
import { fieldFragment, fieldVertex, MAX_RIPPLES } from './fieldShader';
import { GLBoundary } from './GLBoundary';

function Field({ onFirstFrame, onCompiled }: { onFirstFrame: () => void; onCompiled: () => void }) {
  const policy = useMotionMode();
  const mat = useRef<ShaderMaterial>(null);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);

  // Compile off the main thread where the browser allows it (KHR_parallel_shader_compile), then start drawing.
  useEffect(() => {
    let alive = true;
    const done = () => {
      if (!alive) return;
      onCompiled();
      invalidate();
    };
    gl.compileAsync(scene, camera).then(done, done);
    return () => {
      alive = false;
    };
  }, [gl, scene, camera, invalidate, onCompiled]);
  const time = useRef(20 + Math.random() * 60);
  const first = useRef(true);
  const ripple = useRef({ i: 0, x: -1, y: -1, t: -10 });

  const start = colorsAt(dayPalettes[themeStore.get()], scrollState.day);
  const current = useRef({
    c0: [...start.stops[0]] as RGB,
    c1: [...start.stops[1]] as RGB,
    c2: [...start.stops[2]] as RGB,
    ground: [...start.ground] as RGB,
    veil: themeStore.get() === 'dusk' ? 0.12 : 0.24,
  });

  const uniforms = useMemo(
    () => ({
      uTime: { value: time.current },
      uResolution: { value: new Vector2(1, 1) },
      uC0: { value: new Vector3() },
      uC1: { value: new Vector3() },
      uC2: { value: new Vector3() },
      uGround: { value: new Vector3() },
      uVeil: { value: 0.24 },
      uOctaves: { value: 4 },
      uRipples: { value: Array.from({ length: MAX_RIPPLES }, () => new Vector4(0, 0, -100, 0)) },
    }),
    [],
  );

  uniforms.uOctaves.value = policy.mobile ? 2 : 4;

  // Cursor ripples (desktop, full motion only).
  useEffect(() => {
    if (!policy.ripples) return;
    const onMove = (e: PointerEvent) => {
      const x = e.clientX / window.innerWidth;
      const y = 1 - e.clientY / window.innerHeight;
      const r = ripple.current;
      const dist = Math.hypot(x - r.x, y - r.y);
      const now = time.current;
      if (dist < 0.06 || now - r.t < 0.35) return;
      const slot = uniforms.uRipples.value[r.i % MAX_RIPPLES];
      slot.set(x, y, now, Math.min(1, Math.max(0.3, dist * 5)));
      r.i += 1;
      r.x = x;
      r.y = y;
      r.t = now;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [policy.ripples, uniforms]);

  // Strict mode renders on demand: redraw when scroll or theme changes the colours.
  useEffect(() => {
    if (policy.animate) return;
    const redraw = () => invalidate();
    window.addEventListener('scroll', redraw, { passive: true });
    const unsub = themeStore.subscribe(redraw);
    return () => {
      window.removeEventListener('scroll', redraw);
      unsub();
    };
  }, [policy.animate, invalidate]);

  useFrame((_, rawDelta) => {
    const m = mat.current;
    if (!m) return;
    const pol = motionStore.get();
    const delta = Math.min(rawDelta, 0.1);
    time.current += delta * pol.shaderSpeed;

    const theme = themeStore.get();
    const target = colorsAt(dayPalettes[theme], scrollState.day);
    const k = pol.animate ? 1 - Math.exp(-delta * 2.4) : 1;
    const c = current.current;
    lerpInto(c.c0, target.stops[0], k);
    lerpInto(c.c1, target.stops[1], k);
    lerpInto(c.c2, target.stops[2], k);
    lerpInto(c.ground, target.ground, k);
    c.veil += ((theme === 'dusk' ? 0.12 : 0.24) - c.veil) * k;

    const u = m.uniforms;
    u.uTime.value = time.current;
    u.uResolution.value.set(size.width, size.height);
    u.uC0.value.set(...c.c0);
    u.uC1.value.set(...c.c1);
    u.uC2.value.set(...c.c2);
    u.uGround.value.set(...c.ground);
    u.uVeil.value = c.veil;

    if (first.current) {
      first.current = false;
      onFirstFrame();
    }
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        vertexShader={fieldVertex}
        fragmentShader={fieldFragment}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

/** The fixed, full-screen still-water field. Lazy-loaded; the CSS .day-field sits underneath as fallback. */
export default function Background() {
  const policy = useMotionMode();
  const [hidden, setHidden] = useState(() => document.hidden);
  const [failed, setFailed] = useState(false);
  const [shown, setShown] = useState(false);
  const [compiled, setCompiled] = useState(false);
  const onCompiled = useCallback(() => setCompiled(true), []);
  const onFirstFrame = useCallback(() => setShown(true), []);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  if (failed) return null;

  // The field is soft and blurry by nature, so it renders below the device pixel ratio cap (1.5 desktop / 1 mobile).
  const cap = policy.mobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
  const dpr = cap * (policy.mobile ? 0.5 : 0.6);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
      style={{ opacity: shown ? 1 : 0, transition: 'opacity 1.6s cubic-bezier(0.22,1,0.36,1)' }}
    >
      <GLBoundary onError={() => setFailed(true)}>
        <Canvas
          dpr={dpr}
          frameloop={hidden || !compiled ? 'never' : policy.animate ? 'always' : 'demand'}
          gl={{ antialias: false, alpha: true, depth: false, stencil: false, powerPreference: 'high-performance' }}
          style={{ width: '100%', height: '100%' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setFailed(true);
            });
          }}
        >
          <Field onFirstFrame={onFirstFrame} onCompiled={onCompiled} />
        </Canvas>
      </GLBoundary>
    </div>
  );
}
