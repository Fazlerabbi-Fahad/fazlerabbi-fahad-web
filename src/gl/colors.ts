import type { Theme } from '../lib/theme';

export type RGB = [number, number, number];

/** Hex → raw 0..1 RGB. Shaders here output these directly (no colour management), so they match CSS. */
export const hex = (h: string): RGB => {
  const n = parseInt(h.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/** Three colour stops per time of day: [base, light, shade]. */
type Phase = [RGB, RGB, RGB];
export type DayPalette = { dawn: Phase; noon: Phase; dusk: Phase; ground: RGB };

export const dayPalettes: Record<Theme, DayPalette> = {
  morning: {
    // mist + sand + sage
    dawn: [hex('#DCE5E1'), hex('#EFE6D4'), hex('#B9CBBE')],
    // clear + pale sky
    noon: [hex('#E6ECEA'), hex('#EEF2F0'), hex('#D5E2E4')],
    // warm dusk + rose clay + deep sage
    dusk: [hex('#E9D3B8'), hex('#D9B7A6'), hex('#8FA79A')],
    ground: hex('#F3F1EA'),
  },
  dusk: {
    // deep pine, slate teal, a faint warm glow — all low saturation
    dawn: [hex('#141C19'), hex('#1D2723'), hex('#1A2A28')],
    noon: [hex('#151E1D'), hex('#1A2626'), hex('#1D2C30')],
    dusk: [hex('#1A1E1B'), hex('#2C2520'), hex('#1C2A24')],
    ground: hex('#121816'),
  },
};

const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Colours for a given day position (0 dawn → 0.5 midday → 1 dusk). */
export function colorsAt(p: DayPalette, day: number): { stops: Phase; ground: RGB } {
  const d = Math.min(1, Math.max(0, day));
  const [a, b, t] = d < 0.5 ? [p.dawn, p.noon, smooth(d / 0.5)] : [p.noon, p.dusk, smooth((d - 0.5) / 0.5)];
  return { stops: [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], ground: p.ground };
}

export const lerpInto = (out: RGB, target: RGB, k: number) => {
  out[0] += (target[0] - out[0]) * k;
  out[1] += (target[1] - out[1]) * k;
  out[2] += (target[2] - out[2]) * k;
};
