// Erzeugt die App-Icons aus Koukos (src/ui/koukos.ts): SVG + PNGs für Android/iOS.
// Aufruf: node scripts/make-icons.mjs   (braucht Chrome oder Edge für die PNGs)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { koukosSvg } from '../src/ui/koukos.ts';

const out = join(import.meta.dirname, '..', 'public', 'icons');
mkdirSync(out, { recursive: true });

/** Koukos auf Indigo-Fläche; `pad` = Anteil Rand (maskable braucht mehr Sicherheitsabstand) */
function icon(pad, rounded) {
  const inner = koukosSvg('wave').replace('<svg ', '<svg x="{x}" y="{x}" width="{w}" height="{w}" ').replace(/\s+aria-hidden="true"/, '');
  const w = 100 - 2 * pad;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" ${rounded ? 'rx="22"' : ''} fill="#ECEBFF"/>
  ${inner.replaceAll('{x}', String(pad)).replaceAll('{w}', String(w))}
</svg>`;
}

writeFileSync(join(out, 'icon.svg'), icon(8, true));
const maskable = icon(18, false);
writeFileSync(join(out, 'maskable.svg'), maskable);

const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome'].find((p) => existsSync(p));
if (!chrome) {
  console.warn('Kein Chrome gefunden – nur SVGs erzeugt.');
  process.exit(0);
}
const tmp = join(tmpdir(), 'koukos-icons');
mkdirSync(tmp, { recursive: true });
for (const [name, svg, size] of [
  ['icon-192.png', icon(8, false), 192],
  ['icon-512.png', icon(8, false), 512],
  ['icon-180.png', icon(8, false), 180],
  ['maskable-512.png', maskable, 512],
]) {
  const html = join(tmp, `${name}.html`);
  writeFileSync(html, `<!DOCTYPE html><html><body style="margin:0">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${join(tmp, 'profile')}`, `--window-size=${size},${size}`, `--screenshot=${join(out, name)}`, pathToFileURL(html).href], { stdio: 'ignore' });
  console.log('✓', name);
}
rmSync(tmp, { recursive: true, force: true });
