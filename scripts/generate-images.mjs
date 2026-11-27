/**
 * Generates calm, abstract placeholder artwork for every project (cover + two details) as WebP.
 * No screenshots or real data: replace these files with your own images whenever you like.
 *
 *   node scripts/generate-images.mjs
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (...p) => join(root, 'public', 'images', 'projects', ...p);

const W = 1600;
const H = 1000;

// Deterministic pseudo-random numbers so images are stable between runs.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const ink = '#1F2A26';

const palettes = {
  simplepos: { a: '#EFE6D4', b: '#DCE5E1', c: '#B9CBBE', d: '#E9D3B8' },
  'hub-control-room': { a: '#D5E2E4', b: '#E6ECEA', c: '#8FA79A', d: '#EFE6D4' },
  hrms: { a: '#E6ECEA', b: '#EFE6D4', c: '#B9CBBE', d: '#D5E2E4' },
  linkpocket: { a: '#DCE5E1', b: '#E9D3B8', c: '#9DBBA6', d: '#EFE6D4' },
  'bangladesh-startup-graveyard': { a: '#E9D3B8', b: '#D9B7A6', c: '#8FA79A', d: '#DCE5E1' },
};

function base(p, seed) {
  const r = rng(seed);
  const blobs = Array.from({ length: 5 }, (_, i) => {
    const color = [p.b, p.c, p.d, p.b, p.c][i];
    return `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H).toFixed(0)}" r="${(260 + r() * 360).toFixed(0)}" fill="${color}" opacity="${(0.55 + r() * 0.35).toFixed(2)}"/>`;
  }).join('');
  return `
  <defs>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="110"/></filter>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <g filter="url(#soft)">${blobs}</g>`;
}

const line = (extra = '') =>
  `stroke="${ink}" ${extra.includes('stroke-opacity') ? '' : 'stroke-opacity="0.32"'} ${extra.includes('stroke-width') ? '' : 'stroke-width="2"'} ${extra}`;

const motifs = {
  simplepos: (p) => {
    // A receipt and a grid of product tiles.
    const lines = Array.from({ length: 11 }, (_, i) => {
      const y = 290 + i * 46;
      const w = i % 4 === 3 ? 120 : 220 + ((i * 37) % 90);
      return `<line x1="600" y1="${y}" x2="${600 + w}" y2="${y}" ${line()} /><line x1="930" y1="${y}" x2="${960 - (i % 3) * 14}" y2="${y}" ${line()} />`;
    }).join('');
    const tiles = Array.from({ length: 6 }, (_, i) => {
      const x = 1110 + (i % 2) * 150;
      const y = 300 + Math.floor(i / 2) * 150;
      return `<rect x="${x}" y="${y}" width="120" height="120" rx="4" fill="${i === 1 ? p.c : '#F3F1EA'}" fill-opacity="${i === 1 ? 0.8 : 0.55}" ${line()} />`;
    }).join('');
    return `<rect x="560" y="220" width="440" height="600" rx="4" fill="#F3F1EA" fill-opacity="0.7" ${line()} />${lines}${tiles}
      <path d="M560 820 l27 -18 l27 18 l27 -18 l27 18 l27 -18 l27 18 l27 -18 l27 18 l27 -18 l27 18 l27 -18 l27 18 l27 -18 l27 18 l27 -18 l26 18" fill="none" ${line()} />`;
  },
  'hub-control-room': (p) => {
    const cx = 800;
    const cy = 500;
    const rings = [90, 180, 290, 410].map((r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" ${line('stroke-dasharray="2 10"')} />`).join('');
    const r = rng(7);
    const spokes = Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2 + 0.3;
      const d = 180 + r() * 230;
      const x = cx + Math.cos(a) * d;
      const y = cy + Math.sin(a) * d;
      return `<path d="M${cx} ${cy} Q ${cx + Math.cos(a + 0.4) * d * 0.5} ${cy + Math.sin(a + 0.4) * d * 0.5} ${x.toFixed(0)} ${y.toFixed(0)}" fill="none" ${line()} /><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="9" fill="${i % 3 === 0 ? p.c : '#F3F1EA'}" ${line()} />`;
    }).join('');
    return `${rings}${spokes}<circle cx="${cx}" cy="${cy}" r="26" fill="${p.c}" ${line()} />`;
  },
  hrms: (p) => {
    const dots = [];
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 9; col++) {
        const x = 330 + col * 118;
        const y = 250 + row * 125;
        const on = (row * 9 + col) % 7 === 2 || (row === 2 && col === 4);
        dots.push(`<circle cx="${x}" cy="${y}" r="${on ? 30 : 22}" fill="${on ? p.c : '#F3F1EA'}" fill-opacity="${on ? 0.9 : 0.55}" ${line()} />`);
      }
    }
    return dots.join('');
  },
  linkpocket: (p) => {
    const links = [0, 1, 2]
      .map((i) => `<rect x="${380 + i * 230}" y="${410 + (i % 2) * 40}" width="300" height="140" rx="70" fill="none" stroke="${ink}" stroke-opacity="0.34" stroke-width="3" />`)
      .join('');
    const r = rng(11);
    const qr = [];
    for (let y = 0; y < 9; y++) {
      for (let x = 0; x < 9; x++) {
        const corner = (x < 3 && y < 3) || (x > 5 && y < 3) || (x < 3 && y > 5);
        if (corner ? !(x % 2 === 1 && y % 2 === 1) || x === 1 : r() > 0.55) {
          qr.push(`<rect x="${1150 + x * 28}" y="${330 + y * 28}" width="24" height="24" rx="2" fill="${ink}" fill-opacity="${corner ? 0.5 : 0.32}" />`);
        }
      }
    }
    return `${links}<rect x="1130" y="310" width="292" height="292" rx="4" fill="#F3F1EA" fill-opacity="0.6" ${line()} />${qr.join('')}
      <circle cx="${380 + 70}" cy="480" r="12" fill="${p.c}" />`;
  },
  'bangladesh-startup-graveyard': (p) => {
    const stones = [
      [300, 170], [470, 240], [640, 150], [820, 280], [1000, 190], [1180, 230],
    ]
      .map(([x, h], i) => {
        const w = 110 + (i % 3) * 18;
        const y = 720 - h;
        return `<path d="M${x} 720 V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V720 Z" fill="${i === 3 ? p.c : '#F3F1EA'}" fill-opacity="${i === 3 ? 0.75 : 0.5}" ${line()} />`;
      })
      .join('');
    return `<circle cx="1220" cy="300" r="70" fill="#F3F1EA" fill-opacity="0.65" />${stones}<line x1="160" y1="720" x2="1440" y2="720" ${line()} />
      <line x1="220" y1="760" x2="1380" y2="760" ${line('stroke-opacity="0.16"')} />`;
  },
};

/** Abstract interface sketch: sidebar, tiles and a calm trend line. No real data. */
function wireframe(p, seed) {
  const r = rng(seed);
  const pts = Array.from({ length: 12 }, (_, i) => `${520 + i * 80},${640 - Math.sin(i * 0.7 + r() * 0.6) * 60 - i * 12}`).join(' ');
  const tiles = [0, 1, 2]
    .map((i) => `<rect x="${520 + i * 290}" y="250" width="260" height="140" rx="4" fill="#F3F1EA" fill-opacity="0.65" ${line()} />
      <line x1="${550 + i * 290}" y1="295" x2="${650 + i * 290}" y2="295" ${line('stroke-width="6" stroke-linecap="round"')} />
      <line x1="${550 + i * 290}" y1="345" x2="${720 - i * 20 + i * 290}" y2="345" ${line('stroke-opacity="0.18"')} />`)
    .join('');
  const nav = Array.from({ length: 6 }, (_, i) => `<line x1="250" y1="${300 + i * 56}" x2="${360 - (i % 3) * 25}" y2="${300 + i * 56}" ${line(i === 1 ? 'stroke-width="6" stroke-linecap="round"' : '')} />`).join('');
  return `<rect x="200" y="180" width="1200" height="640" rx="4" fill="#F3F1EA" fill-opacity="0.45" ${line()} />
    <line x1="460" y1="180" x2="460" y2="820" ${line()} />${nav}${tiles}
    <rect x="520" y="430" width="840" height="330" rx="4" fill="#F3F1EA" fill-opacity="0.5" ${line()} />
    <polyline points="${pts}" fill="none" stroke="${p.c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />`;
}

function svg(inner, p, seed) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${base(p, seed)}${inner}</svg>`;
}

async function write(file, markup) {
  await mkdir(dirname(file), { recursive: true });
  await sharp(Buffer.from(markup)).webp({ quality: 80, effort: 5 }).toFile(file);
  console.log('  wrote', file.replace(root, '.'));
}

let seed = 3;
for (const [slug, p] of Object.entries(palettes)) {
  const motif = motifs[slug](p);
  await write(out(slug, 'cover.webp'), svg(motif, p, seed++));
  await write(out(slug, 'detail-1.webp'), svg(wireframe(p, seed), p, seed++));
  // Detail 2: the motif, scaled up and offset, as a close crop.
  await write(out(slug, 'detail-2.webp'), svg(`<g transform="translate(-520 -260) scale(1.6)">${motif}</g>`, p, seed++));
}
