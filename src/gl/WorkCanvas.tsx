import { useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
// Deep import: the drei barrel would pull in far more than we use.
import { View } from '@react-three/drei/web/View';
import { useMotionMode } from '../motion';
import { useStore } from '../lib/store';
import { workGL } from '../lib/app';
import { GLBoundary } from './GLBoundary';

/** Clears the whole canvas each frame before the views draw, so moving panels leave no trails. */
function Clear({ active }: { active: boolean }) {
  const gl = useThree((s) => s.gl);
  useFrame((s) => {
    s.gl.setScissorTest(false);
    s.gl.clear(true, true);
  }, 0);
  useEffect(() => {
    if (!active) {
      gl.setScissorTest(false);
      gl.clear(true, true);
    }
  }, [active, gl]);
  return null;
}

/**
 * One fixed, transparent canvas shared by all project images (drei <View> scissors each panel).
 * It only renders while the work section is near the viewport.
 */
export default function WorkCanvas() {
  const policy = useMotionMode();
  const active = useStore(workGL.active);
  const [hidden, setHidden] = useState(() => document.hidden);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const dpr = policy.mobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
  const running = active && !hidden;

  return (
    <div id="work-gl" aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1]">
      <GLBoundary onError={() => workGL.failed.set(true)}>
        <Canvas
          dpr={dpr}
          frameloop={running ? 'always' : 'never'}
          gl={{ antialias: false, alpha: true, depth: false, stencil: false, premultipliedAlpha: true }}
          style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              workGL.failed.set(true);
            });
          }}
        >
          <Clear active={running} />
          <View.Port />
        </Canvas>
      </GLBoundary>
    </div>
  );
}
