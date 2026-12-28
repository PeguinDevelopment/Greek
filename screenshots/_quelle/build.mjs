// Erzeugt alle Demo-Bildschirme als HTML und macht davon Screenshots (390×844, doppelte Auflösung).
// Aufruf:  node screenshots/_quelle/build.mjs            (alle)
//          node screenshots/_quelle/build.mjs b 04       (nur Variante b, nur Bildschirme mit "04")
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { screens } from './screens.mjs';
import { variants } from './variants.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const outRoot = join(here, '..');
const base = readFileSync(join(here, 'base.css'), 'utf8');
const [onlyVariant, onlyScreen] = process.argv.slice(2);

const chromeCandidates = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
];
const chrome = chromeCandidates.find((p) => existsSync(p));
if (!chrome) throw new Error('Kein Chrome/Edge gefunden');

const page = (v, s) => `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>${v.name} – ${s.title}</title>
<style>${base}\n${v.css}</style></head><body><div class="app">${s.html()}</div></body></html>`;

for (const v of variants) {
  if (onlyVariant && !v.id.includes(`-${onlyVariant}-`)) continue;
  const htmlDir = join(here, 'html', v.id);
  const pngDir = join(outRoot, v.dir);
  mkdirSync(htmlDir, { recursive: true });
  mkdirSync(pngDir, { recursive: true });
  for (const s of screens) {
    if (onlyScreen && !s.id.includes(onlyScreen)) continue;
    const htmlFile = join(htmlDir, `${s.id}.html`);
    writeFileSync(htmlFile, page(v, s));
    const png = join(pngDir, `${s.id}.png`);
    execFileSync(chrome, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
      `--user-data-dir=${join(tmpdir(), 'griechisch-mockups-chrome')}`,
      '--window-size=390,844', '--force-device-scale-factor=2',
      `--screenshot=${png}`, pathToFileURL(htmlFile).href,
    ], { stdio: 'ignore' });
    console.log('✓', v.id, s.id);
  }
}

// Übersichtsseite zum Vergleichen aller Varianten nebeneinander
const rows = screens.map((s) => `<section><h2>${s.title}</h2><div class="row">${variants
  .map((v) => `<figure><img src="${v.dir}/${s.id}.png" loading="lazy"><figcaption>${v.dir} · ${v.name}</figcaption></figure>`)
  .join('')}</div></section>`).join('');
const legend = variants.map((v) => `<li><b>${v.dir} · ${v.name}</b> – ${v.desc}</li>`).join('');
writeFileSync(join(outRoot, 'uebersicht.html'), `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Design-Varianten – Übersicht</title>
<style>body{font-family:"Segoe UI",sans-serif;background:#e9eaee;margin:0;padding:24px 32px;color:#111}h1{margin:0 0 8px}ul{margin:0 0 24px;padding-left:20px;line-height:1.6}
section{margin-bottom:40px}h2{font-size:17px;margin:0 0 12px}.row{display:flex;gap:22px;overflow-x:auto}figure{margin:0;flex:none}
img{width:300px;border-radius:28px;box-shadow:0 6px 24px rgba(0,0,0,.16);display:block}figcaption{text-align:center;font-size:13px;margin-top:8px;color:#444}</style></head>
<body><h1>Design-Varianten</h1><ul>${legend}</ul>${rows}</body></html>`);
console.log('✓ uebersicht.html');
