export const MAX_RIPPLES = 6;

export const fieldVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const fieldFragment = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uC0;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uGround;
uniform float uVeil;
uniform int uOctaves;
uniform vec4 uRipples[${MAX_RIPPLES}]; // xy = position (0..1), z = birth time, w = strength

// Simplex 3D noise — Ashima Arts / Stefan Gustavson (MIT).
vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + 2.0 * C.xxx;
  vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float fbm(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    if (i >= uOctaves) break;
    sum += amp * snoise(p);
    p = p * 2.02 + vec3(1.7, 9.2, 3.1);
    amp *= 0.5;
  }
  return sum;
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);

  // Cursor ripples: slow, decaying radial waves that bend the field.
  vec2 disp = vec2(0.0);
  float glint = 0.0;
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 r = uRipples[i];
    if (r.w <= 0.0) continue;
    float age = uTime - r.z;
    if (age < 0.0 || age > 6.0) continue;
    vec2 rp = (r.xy - 0.5) * vec2(aspect, 1.0);
    vec2 dir = p - rp;
    float d = length(dir);
    float front = age * 0.16;
    float ring = exp(-pow((d - front) * 9.0, 2.0));
    float wave = sin((d - front) * 38.0) * ring * exp(-age * 0.75) * r.w;
    disp += normalize(dir + 1e-5) * wave * 0.022;
    glint += wave;
  }
  p += disp;

  // Layered, domain-warped noise flowing very slowly, like mist over still water.
  float t = uTime * 0.035;
  vec2 q = vec2(fbm(vec3(p * 0.9, t)), fbm(vec3(p * 0.9 + vec2(5.2, 1.3), t * 1.1)));
  float n = fbm(vec3(p * 0.75 + q * 1.15, t * 0.8));
  float m = fbm(vec3(p * 0.6 - q * 0.8 + vec2(3.0, -2.0), t * 0.6 + 10.0));

  vec3 col = mix(uC0, uC1, smoothstep(-0.45, 0.55, n));
  col = mix(col, uC2, smoothstep(-0.15, 0.75, m) * 0.85);

  // Long, horizontal light bands, like reflections on water.
  float band = snoise(vec3(p.x * 0.35, p.y * 3.2 + q.x * 0.6, t * 0.5));
  col += (band * 0.5 + 0.5) * 0.025 * (uC1 - uC0 + 0.15);

  col += glint * 0.035;

  // Soft veil toward the page ground keeps text readable over the field.
  float vignette = smoothstep(1.25, 0.15, length(vUv - 0.5));
  col = mix(uGround, col, mix(1.0 - uVeil, 1.0 - uVeil * 0.6, vignette));

  gl_FragColor = vec4(col, 1.0);
}
`;
