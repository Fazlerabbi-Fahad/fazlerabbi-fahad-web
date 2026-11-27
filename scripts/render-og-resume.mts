/**
 * Renders public/og.jpg (1200×630: name + title on the dawn gradient), public/apple-touch-icon.png,
 * and a simple public/resume.pdf from src/content.ts, using a locally installed Edge or Chrome in
 * headless mode (so the real web fonts are used).
 *
 *   node scripts/render-og-resume.mts
 *
 * Replace public/resume.pdf with your own résumé whenever you like; this one is a tidy starting point.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { education, experience, links, person, projects, site, skills } from '../src/content.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = (f: string) => join(root, 'public', f);
const work = mkdtempSync(join(tmpdir(), 'stillwater-'));

const browsers = [
  process.env.CHROME_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter((p): p is string => !!p && existsSync(p));
if (!browsers.length) throw new Error('No Edge/Chrome found. Set CHROME_PATH to a Chromium-based browser.');
const browser = browsers[0];

const fonts = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,200;0,9..144,300;1,9..144,200;1,9..144,300&family=JetBrains+Mono&display=block" rel="stylesheet">
<link href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500&display=block" rel="stylesheet">`;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function run(args: string[]) {
  execFileSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--virtual-time-budget=8000', ...args], { stdio: 'ignore' });
}

// ── Open Graph image ─────────────────────────────────────────────────────────
const ogHtml = `<!doctype html><meta charset="utf-8">${fonts}<style>
html,body{margin:0;width:1200px;height:630px;overflow:hidden}
body{background:
  radial-gradient(70% 90% at 15% 20%, #EFE6D4 0%, transparent 60%),
  radial-gradient(80% 90% at 90% 80%, #B9CBBE 0%, transparent 65%),
  radial-gradient(60% 60% at 70% 10%, #E6ECEA 0%, transparent 70%),
  #DCE5E1;color:#1F2A26;font-family:Satoshi,sans-serif;display:flex;flex-direction:column;justify-content:flex-end;padding:0 84px 76px;box-sizing:border-box}
.mono{font:400 18px/1.4 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#4A544F}
h1{font:200 112px/0.92 Fraunces,serif;font-variation-settings:'opsz' 144;letter-spacing:-.02em;margin:22px 0 26px}
h1 em{font-style:italic;display:block;padding-left:190px}
p{font:300 italic 32px/1.3 Fraunces,serif;margin:0}
.dot{position:absolute;top:70px;right:84px;width:14px;height:14px;border-radius:50%;background:#6E8F7A}
</style><div class="dot"></div>
<div class="mono">${esc(person.title)} · ${esc(person.city)}</div>
<h1>${esc(person.nameLines[0])}<em>${esc(person.nameLines[1])}</em></h1>
<p>${esc(person.intro)}</p>`;
const ogFile = join(work, 'og.html');
writeFileSync(ogFile, ogHtml);
const ogPng = join(work, 'og.png');
run([`--screenshot=${ogPng}`, '--window-size=1200,630', pathToFileURL(ogFile).href]);
await sharp(ogPng).resize(1200, 630).jpeg({ quality: 86, mozjpeg: true }).toFile(pub('og.jpg'));
console.log('  wrote public/og.jpg');

// ── Apple touch icon (from the favicon) ──────────────────────────────────────
await sharp(pub('favicon.svg'), { density: 600 }).resize(180, 180).png().toFile(pub('apple-touch-icon.png'));
console.log('  wrote public/apple-touch-icon.png');

// ── Résumé PDF ───────────────────────────────────────────────────────────────
const resumeHtml = `<!doctype html><meta charset="utf-8"><title>${esc(person.name)} · Résumé</title>${fonts}<style>
@page{size:A4;margin:18mm 18mm 16mm}
body{font:400 10.5pt/1.55 Satoshi,sans-serif;color:#1F2A26;margin:0}
h1{font:200 34pt/1 Fraunces,serif;font-variation-settings:'opsz' 144;margin:0 0 6pt;letter-spacing:-.01em}
h2{font:400 8pt/1.4 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#5E6863;margin:18pt 0 8pt}
h3{font:300 14pt/1.25 Fraunces,serif;margin:0}
.mono{font:400 8pt/1.5 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase;color:#5E6863}
.row{display:flex;justify-content:space-between;align-items:baseline;gap:12pt}
ul{margin:5pt 0 0;padding-left:14pt} li{margin:2pt 0}
.entry{margin-bottom:11pt;break-inside:avoid}
a{color:#1F2A26;text-decoration:none}
.lead{font:300 italic 13pt/1.4 Fraunces,serif;margin:6pt 0 0;max-width:46em}
.skills td{padding:2pt 14pt 2pt 0;vertical-align:top}
</style>
<h1>${esc(person.name)}</h1>
<div class="mono">${esc(person.title)} · ${esc(person.city)}, ${esc(person.country)} · <a href="mailto:${links.email}">${links.email}</a> · <a href="${site.url}">${site.url.replace(/^https?:\/\//, '')}</a></div>
<p class="lead">${esc(person.summary)}</p>
<h2>Experience</h2>
${experience.map((r) => `<div class="entry"><div class="row"><h3>${esc(r.company)}</h3><span class="mono">${esc(r.start)} – ${esc(r.end)}</span></div><div>${esc(r.title)}</div><ul>${r.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></div>`).join('')}
<h2>Selected projects</h2>
${projects.map((p) => `<div class="entry"><div class="row"><h3>${esc(p.title)}</h3><span class="mono">${esc(p.year)} · ${esc(p.status)}</span></div><div>${esc(p.summary)}</div><div class="mono">${esc(p.stack.join(' · '))}</div></div>`).join('')}
<h2>Skills</h2>
<table class="skills">${skills.map((g) => `<tr><td class="mono">${esc(g.name)}</td><td>${esc(g.items.join(', '))}</td></tr>`).join('')}</table>
<h2>Education</h2>
<div class="row"><h3>${esc(education.school)}</h3><span class="mono">${esc(education.start)} – ${esc(education.end)}</span></div><div>${esc(education.degree)}</div>`;
const resumeFile = join(work, 'resume.html');
writeFileSync(resumeFile, resumeHtml);
run([`--print-to-pdf=${pub('resume.pdf')}`, '--no-pdf-header-footer', pathToFileURL(resumeFile).href]);
console.log('  wrote public/resume.pdf');
