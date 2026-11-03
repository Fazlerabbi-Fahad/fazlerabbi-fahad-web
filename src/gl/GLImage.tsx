import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
// Deep import: the drei barrel would pull in far more than we use.
import { View } from '@react-three/drei/web/View';
import { LinearFilter, TextureLoader, Vector2, type ShaderMaterial, type Texture } from 'three';
import { motionStore } from '../motion';
import { scrollState } from '../lib/scroll';
import { imageFragment, imageVertex } from './imageShader';

type Props = {
  src: string;
  /** 0 or 1, written by the DOM on hover/focus. */
  hover: MutableRefObject<number>;
  /** Called once the texture has been drawn, so the DOM <img> underneath can fade out. */
  onReady: () => void;
  /** Overall distortion strength (lighter on mobile). */
  strength: number;
};

function Plane({ src, hover, onReady, strength }: Props) {
  const mat = useRef<ShaderMaterial>(null);
  const [tex, setTex] = useState<Texture | null>(null);
  const fired = useRef(false);
  const state = useRef({ hover: 0, vel: 0, alpha: 0 });

  useEffect(() => {
    let alive = true;
    new TextureLoader().load(src, (t) => {
      if (!alive) return t.dispose();
      t.generateMipmaps = false;
      t.minFilter = LinearFilter;
      t.magFilter = LinearFilter;
      setTex(t);
    });
    return () => {
      alive = false;
    };
  }, [src]);

  useEffect(() => () => tex?.dispose(), [tex]);

  const uniforms = useMemo(
    () => ({
      uTex: { value: null as Texture | null },
      uRes: { value: new Vector2(1, 1) },
      uImg: { value: new Vector2(1, 1) },
      uTime: { value: Math.random() * 10 },
      uHover: { value: 0 },
      uVel: { value: 0 },
      uStrength: { value: strength },
      uRadius: { value: 4 },
      uAlpha: { value: 0 },
    }),
    [],
  );

  useFrame((s, rawDelta) => {
    const m = mat.current;
    if (!m || !tex) return;
    const delta = Math.min(rawDelta, 0.1);
    const pol = motionStore.get();
    const st = state.current;
    const k = 1 - Math.exp(-delta * 3);
    st.hover += (hover.current - st.hover) * k;
    const v = pol.travel ? Math.min(1, Math.abs(scrollState.velocity) / 2600) : 0;
    st.vel += (v - st.vel) * (1 - Math.exp(-delta * 4));
    st.alpha += (1 - st.alpha) * (1 - Math.exp(-delta * 5));

    const img = tex.image as HTMLImageElement;
    const u = m.uniforms;
    u.uTex.value = tex;
    u.uImg.value.set(img.width, img.height);
    u.uRes.value.set(s.size.width * s.viewport.dpr, s.size.height * s.viewport.dpr);
    u.uRadius.value = 4 * s.viewport.dpr;
    u.uTime.value += delta * pol.shaderSpeed;
    u.uHover.value = st.hover;
    u.uVel.value = st.vel;
    u.uStrength.value = strength;
    u.uAlpha.value = st.alpha;

    if (!fired.current && st.alpha > 0.98) {
      fired.current = true;
      onReady();
    }
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={imageVertex}
        fragmentShader={imageFragment}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

/** A project image drawn on a WebGL plane that tracks this element's box (drei <View>). */
export default function GLImage(props: Props) {
  return (
    <View className="absolute inset-0">
      <Plane {...props} />
    </View>
  );
}
