export const imageVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const imageFragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;      // box size in px
uniform vec2 uImg;      // texture size in px
uniform float uTime;
uniform float uHover;   // 0..1
uniform float uVel;     // 0..1, scroll speed
uniform float uStrength;
uniform float uRadius;  // corner radius in px
uniform float uAlpha;

void main() {
  // object-fit: cover
  float boxAspect = uRes.x / max(uRes.y, 1.0);
  float imgAspect = uImg.x / max(uImg.y, 1.0);
  vec2 scale = boxAspect > imgAspect ? vec2(1.0, imgAspect / boxAspect) : vec2(boxAspect / imgAspect, 1.0);
  vec2 uv = (vUv - 0.5) * scale + 0.5;

  // Ease in a touch on hover, like leaning closer to the water.
  uv = (uv - 0.5) * (1.0 - uHover * 0.035) + 0.5;

  // Liquid drift: always faintly alive, a little more on hover and while moving.
  float s = (0.0022 + uHover * 0.0075 + uVel * 0.018) * uStrength;
  float t = uTime;
  uv.x += sin(uv.y * 8.0 + t * 0.6) * s + sin(uv.y * 21.0 - t * 0.9) * s * 0.35;
  uv.y += sin(uv.x * 6.5 - t * 0.5) * s * 0.8;

  // A whisper of chromatic separation with velocity.
  float split = uVel * 0.0045 * uStrength;
  vec3 col;
  col.r = texture2D(uTex, uv + vec2(split, 0.0)).r;
  col.g = texture2D(uTex, uv).g;
  col.b = texture2D(uTex, uv - vec2(split, 0.0)).b;

  // Rounded corners (4px max, per the design system).
  vec2 p = (vUv - 0.5) * uRes;
  vec2 q = abs(p) - (uRes * 0.5 - uRadius);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float a = 1.0 - smoothstep(-0.75, 0.75, d);

  gl_FragColor = vec4(col * a * uAlpha, a * uAlpha);
}
`;
